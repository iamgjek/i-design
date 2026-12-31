import unittest
from scripts.import_checkup import merge

PAGE = "https://example.org/"


def snapshot():
    sections = []
    for i in range(1, 7):
        sid = f"{i:02}"
        sections.append(dict(id=sid, title="測試", method="抽查", status="正常", note="限制", checks=[
            dict(id=sid+"-1", name="測項", status="正常", grade="A", detail="紀錄", url=PAGE),
            dict(id=sid+"-limit", name="限制", status="未驗證", grade="D", detail="待查", url=PAGE),
        ]))
    return dict(schema="i-design.checkup/v1", page=PAGE, environment="測試",
                startedAt="2026-01-01T00:00:00Z", sections=sections)


class ImportTest(unittest.TestCase):
    def test_grades_and_no_automatic_publication(self):
        data = snapshot()
        data['sections'][1]['checks'][0]['grade'] = 'C'
        data['sections'][2]['checks'][0]['grade'] = 'B'
        case = dict(public=[], priority=[], client_visible=[], ratings={'existing': 1})
        for direct, first in [(False,'B'),(True,'A')]:
            result = merge(data, case, PAGE, direct)
            self.assertEqual([row[0] for row in result['findings'].values()][:6],
                             [first,'D','C','D','B','D'])
            self.assertEqual(len(result['unverified']),6)
            self.assertTrue(all(result[k]==v for k,v in case.items()))

    def test_reject_collisions_and_wrong_sources(self):
        data = snapshot()
        case = merge(data, {}, PAGE)
        with self.assertRaises(ValueError):
            merge(data, case, PAGE)
        with self.assertRaises(ValueError):
            merge(data, {}, PAGE+'other')
        data['sections'][0]['checks'][0]['url']='https://other.example.org/'
        with self.assertRaises(ValueError):
            merge(data, {}, PAGE)
        data['sections'].pop()
        with self.assertRaises(ValueError):
            merge(data, {}, PAGE)
