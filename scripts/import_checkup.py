"""Merge a v1 JSON snapshot into a new private website-healthcheck-client case file."""
import argparse
import datetime
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

import yaml


def validate(ok, message):
    if not ok:
        raise ValueError(message)


def field(value):
    validate(isinstance(value, str) and 0 < len(value) <= 800 and value.replace('　',' ').replace(' ',' ').isprintable(), '文字欄位無效')
    return value


def origin(url):
    parts = urlsplit(field(url))
    validate(parts.scheme in ('https', 'http') and parts.hostname and not parts.username
             and not parts.password and not parts.port and not parts.query and not parts.fragment
             and '\\' not in url, '來源網址無效')
    return parts.scheme, parts.hostname


def merge(data, case, page, direct=False):
    validate(data['schema'] == 'i-design.checkup/v1', '巡檢版本不支援')
    site = origin(page)
    validate(data['page'] == page and case.get('checkup_page', page) == page, '案件網址不符')
    stamp = datetime.datetime.fromisoformat(data['startedAt'])
    validate(stamp.tzinfo is not None, '缺少時區')
    prefix = 'WC' + stamp.astimezone(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S')
    sections = data['sections']
    validate([s['id'] for s in sections] == ['01','02','03','04','05','06'], '六項不完整')
    sources = dict(case.get('sources', {}))
    findings = dict(case.get('findings', {}))
    restricted = set().union(*(case.get(k, []) for k in ('priority','client_visible','public','observed_impacts')))
    snapshots = dict(case.get('checkup_snapshots', {}))
    validate(prefix not in snapshots, '重複匯入')
    snapshots[prefix] = {'page':page, 'startedAt':data['startedAt'], 'sections':{}}
    pending = list(case.get('unverified', []))
    for section in sections:
        sid = section['id']
        title = field(section['title'])
        snapshots[prefix]['sections'][sid] = [title,field(section['status']),field(section['note'])]
        checks = section['checks']
        validate(1 <= len(checks) <= 100 and any(c['id']==sid+'-limit' for c in checks), '缺少檢測限制')
        for check in checks:
            cid = field(check['id'])
            validate(re.fullmatch(sid+r'-(?:[1-9][0-9]*|limit)', cid), '項目代碼無效')
            key = prefix + '-' + cid
            validate(key not in sources and key not in findings and key not in restricted, '重複匯入或代碼衝突')
            url = check['url']
            validate(origin(url) == site, '檢查網址跨站')
            state = field(check['status'])
            level = check['grade']
            validate(level in ('A','B','C','D'), '證據分級無效')
            if cid.endswith('-limit') or state in ('未完成','未驗證','另行測試','無法確認'):
                level = 'D'
            elif level == 'A' and not direct:
                level = 'B'
            if level == 'D':
                pending.append(key)
            sources[key] = '｜'.join((stamp.isoformat(), page, url, title, field(section['method']),
                                     field(data['environment']), '直接實測' if direct else '提供的報告'))
            # The report text may mix advice and observations. Only the status is a finding.
            detail = field(check['detail']) if check['detail'] else ''
            findings[key] = [level, key, field(check['name']), '巡檢紀錄為「'+state+'」',
                             '尚待人工評估對訪客的影響', '依原始紀錄複核後再決定優先順序']
            if detail:
                sources[key] += '｜原報告摘錄（含提示）' + detail
    return {**case, 'checkup_snapshots':snapshots, 'checkup_page':page, 'sources':sources, 'findings':findings, 'unverified':pending}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('snapshot',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--page', required=True, help='核對最終受檢頁面完整網址')
    parser.add_argument('--case',type=Path)
    parser.add_argument('--direct', action='store_true', help='限親自執行、已核對來源的巡檢')
    args=parser.parse_args()
    validate(args.snapshot.stat().st_size <= 524288, '巡檢檔過大')
    data=json.loads(args.snapshot.read_text(encoding='utf8'))
    case=yaml.safe_load(args.case.read_text(encoding='utf8')) if args.case else {
        'priority':[], 'public':[], 'client_visible':[], 'observed_impacts':[]}
    if args.case:
        validate(case.get('checkup_page') == args.page, '請先在案件中設定 checkup_page 核對受檢頁面')
    merged=merge(data,case,args.page,args.direct)
    content=yaml.safe_dump(merged,allow_unicode=True,sort_keys=False,width=200)
    with open(args.output,'x',encoding='utf8',opener=lambda path,flags:os.open(path,flags,0o600)) as f:
        f.write(content)


if __name__=='__main__':
    main()
