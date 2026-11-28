import axios from 'axios';
import * as cheerio from 'cheerio';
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

async function runAudit() {
  const [postsRes, mediaRes] = await Promise.all([
    client.get('/wp-json/wp/v2/posts?per_page=100'),
    client.get('/wp-json/wp/v2/media?per_page=100')
  ]);

  const postIssues = [];
  for (const post of postsRes.data) {
    const $ = cheerio.load(post.content?.rendered || '');
    const h1Count = $('h1').length;
    const utmLinks = $('a[href*="utm_source="]').length;
    if (h1Count > 0 || utmLinks > 0) {
      postIssues.push({ id: post.id, slug: post.slug, inContentH1: h1Count, utmLinks });
    }
  }

  const missingAlt = mediaRes.data.filter(m => !m.alt_text || !m.alt_text.trim()).map(m => m.id);
  console.log('Posts needing attention:', postIssues.length, postIssues);
  console.log('Media missing alt_text:', missingAlt.length);
}

runAudit().catch(console.error);
