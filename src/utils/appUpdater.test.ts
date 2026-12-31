import test from 'node:test';
import assert from 'node:assert/strict';
import { isRemoteVersionNewer, type LocalBuildInfo, type RemoteVersionInfo } from './appUpdater';

const baseLocal: LocalBuildInfo = {
  version: '1.0.0',
  commitSha: '9dd3869',
  builtAt: '2026-12-31T01:18:00.000Z',
  isNativeAndroid: true,
};

const baseRemote: RemoteVersionInfo = {
  version: '1.0.0',
  commitSha: 'abc1234',
  builtAt: '2026-12-31T01:35:00.000Z',
  releasePageUrl: 'https://github.com/IAbolfazlmhm/kinetix-coach/releases/tag/latest',
  apkUrl: 'https://github.com/IAbolfazlmhm/kinetix-coach/releases/latest/download/kinetix-coach.apk',
};

test('isRemoteVersionNewer detects newer commit SHA built after local build', () => {
  assert.equal(isRemoteVersionNewer(baseLocal, baseRemote), true);
  assert.equal(isRemoteVersionNewer(baseLocal, { ...baseRemote, commitSha: '9dd3869' }), false);
  assert.equal(
    isRemoteVersionNewer(baseLocal, { ...baseRemote, builtAt: '2026-12-30T23:00:00.000Z' }),
    false
  );
  assert.equal(isRemoteVersionNewer({ ...baseLocal, commitSha: 'dev' }, baseRemote), false);
});
