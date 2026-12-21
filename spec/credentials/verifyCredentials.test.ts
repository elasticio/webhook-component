import { describe, it } from 'node:test';
import assert from 'node:assert';
import verifyCredentials from '../../verifyCredentials';
import { getContext } from '../common';

describe('verifyCredentials', () => {
  it('should verify empty cfg as No Auth', async () => {
    const context = getContext();
    const result = await verifyCredentials.call(context, {});
    assert.deepEqual(result, { verified: true });
  });

  it('should verify NO_AUTH', async () => {
    const context = getContext();
    const result = await verifyCredentials.call(context, { auth: { type: 'NO_AUTH' } });
    assert.deepEqual(result, { verified: true });
  });

  describe('BASIC', () => {
    it('should verify valid BASIC credentials', async () => {
      const context = getContext();
      const result = await verifyCredentials.call(context, {
        auth: {
          type: 'BASIC',
          basic: { username: 'u', password: 'p' }
        }
      });
      assert.deepEqual(result, { verified: true });
    });

    it('should throw when username is missing', async () => {
      const context = getContext();
      await assert.rejects(
        () => verifyCredentials.call(context, {
          auth: {
            type: 'BASIC',
            basic: { password: 'p' }
          }
        }),
        /Username is required for Basic auth/
      );
    });

    it('should throw when password is missing', async () => {
      const context = getContext();
      await assert.rejects(
        () => verifyCredentials.call(context, {
          auth: {
            type: 'BASIC',
            basic: { username: 'u' }
          }
        }),
        /Password is required for Basic auth/
      );
    });
  });

  describe('API_KEY', () => {
    it('should verify valid API_KEY credentials', async () => {
      const context = getContext();
      const result = await verifyCredentials.call(context, {
        auth: {
          type: 'API_KEY',
          apiKey: { headerName: 'X-Api-Key', headerValue: 'secret' }
        }
      });
      assert.deepEqual(result, { verified: true });
    });

    it('should throw when headerName is missing', async () => {
      const context = getContext();
      await assert.rejects(
        () => verifyCredentials.call(context, {
          auth: {
            type: 'API_KEY',
            apiKey: { headerValue: 'secret' }
          }
        }),
        /Header Name is required for API Key auth/
      );
    });

    it('should throw when headerValue is missing', async () => {
      const context = getContext();
      await assert.rejects(
        () => verifyCredentials.call(context, {
          auth: {
            type: 'API_KEY',
            apiKey: { headerName: 'X-Api-Key' }
          }
        }),
        /Header Value is required for API Key auth/
      );
    });
  });

  for (const type of ['HMAC', 'HMAC_BASE64', 'HMAC_TWO', 'HMAC_TWO_BASE64']) {
    describe(type, () => {
      it(`should verify valid ${type} credentials`, async () => {
        const context = getContext();
        const result = await verifyCredentials.call(context, {
          auth: {
            type,
            hmacSecret: { headerValue: 'secret' }
          }
        });
        assert.deepEqual(result, { verified: true });
      });

      it(`should throw when hmacSecret.headerValue is missing for ${type}`, async () => {
        const context = getContext();
        await assert.rejects(
          () => verifyCredentials.call(context, {
            auth: {
              type,
              hmacSecret: {}
            }
          }),
          /HMAC verification shared secret is required for HMAC auth/
        );
      });
    });
  }
});
