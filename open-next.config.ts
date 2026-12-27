import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// Durable app data lives in Upstash Redis when configured.
// No incremental cache is required for this draft.
export default defineCloudflareConfig();
