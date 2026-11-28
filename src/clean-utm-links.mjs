import axios from 'axios';
import dotenv from 'dotenv';
import dns from 'dns';

dns.setDefaultResultOrder('ipv4first');
dotenv.config();

const auth = Buffer.from(`${process.env.WP_USER}:${process.env.WP_APP_PASS}`).toString('base64');
const client = axios.create({
  baseURL: process.env.WP_BASE_URL,
  headers: { Authorization: `Basic ${auth}` },
  timeout: 20000
});

/**
 * Strips ?utm_source=... query parameters from internal links inside posts
 * to eliminate unnecessary canonicalised crawl URLs.
 */
async function cleanInternalUtmLinks() {
  const res = await client.get('/wp-json/wp/v2/posts?per_page=100');
  for (const post of res.data) {
    const rendered = post.content?.rendered || '';
    if (!rendered.includes('utm_source=')) continue;

    const single = await client.get(`/wp-json/wp/v2/posts/${post.id}?context=edit`);
    const raw = single.data?.content?.raw || '';
    const cleaned = raw
      .replace(/\?utm_source=[^&"'\s]+(&amp;|&)?/g, (_, amp) => (amp ? '?' : ''))
      .replace(/(&amp;|&)utm_source=[^&"'\s]+/g, '');

    if (cleaned !== raw) {
      await client.post(`/wp-json/wp/v2/posts/${post.id}`, { content: cleaned });
      console.log(`Cleaned UTM parameters in post #${post.id}`);
    }
  }
}

cleanInternalUtmLinks().catch(console.error);
