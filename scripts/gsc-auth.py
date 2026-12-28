"""Use the existing service account directly, without IAM impersonation."""
import json
import os
import sys

from google.auth.exceptions import RefreshError
from google.auth.transport.requests import AuthorizedSession, Request
from google.oauth2.service_account import Credentials

scope = 'https://www.googleapis.com/auth/webmasters'
site = 'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Ai-design.app'
try:
    info = json.loads(os.environ.pop('GSC_SERVICE_ACCOUNT_JSON'))
    if info.get('token_uri') != 'https://oauth2.googleapis.com/token':
        sys.exit('Unexpected Google token endpoint')
    creds = Credentials.from_service_account_info(info, scopes=[scope])
    creds.refresh(Request())
except RefreshError as error:
    details = error.args[1] if len(error.args) > 1 and isinstance(error.args[1], dict) else {}
    reason = details.get('error', '')
    if reason not in ('invalid_grant', 'invalid_client', 'invalid_scope', 'unauthorized_client'):
        reason = 'OAuth refresh failed'
    sys.exit(f'Google OAuth failed ({reason}). Check service account and active key.')
except (KeyError, ValueError, TypeError):
    sys.exit('Invalid GSC service account JSON or key')

with AuthorizedSession(creds) as session:
    result = session.get(site, timeout=15, allow_redirects=False)
    if result.status_code != 200:
        sys.exit(f'Google Search Console property check failed (HTTP {result.status_code})')
    level = result.json().get('permissionLevel')
    if level not in ('siteOwner', 'siteFullUser'):
        sys.exit('Google Search Console requires owner or full user permission')
    print('Search Console property verified', level)
print('::add-mask::' + creds.token)
with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
    print('access_token=' + creds.token, file=output)
