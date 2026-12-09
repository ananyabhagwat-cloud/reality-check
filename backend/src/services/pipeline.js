import crypto from 'node:crypto';
import { Investigation, Source, Claim, Report, JobRun } from '../models/index.js';
import { searchWeb } from './search.js';
import { safeFetch } from './safeFetch.js';

const stages = ['classify', 'resolve', 'decompose', 'discover', 'extract', 'assess', 'report'];
const setStage = async (id, index, status = 'running') => Investigation.findByIdAndUpdate(id, { status: 'running', progress: index, currentStage: stages[index - 1] || 'queued', steps: stages.map((name, i) => ({ name, status: i < index - 1 ? 'complete' : i === index - 1 ? status : 'waiting' })) });

function queriesFor(input) {
  const q = input.primary;
  return [
    `${input.brand || ''} ${q} official product specifications manufacturer`.trim(),
    `${input.brand || ''} ${q} safety recall notice`.trim(),
    `${input.brand || ''} ${q} independent review test`.trim(),
    `${input.seller || ''} ${q} seller store`.trim()
  ];
}
function plainText(html) {
  return html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim().slice(0, 1800);
}
export function queueInvestigation(id) {
  setImmediate(() => runInvestigation(id).catch(error => console.error('Pipeline failed:', error.message)));
}
export async function runInvestigation(id) {
  const inv = await Investigation.findById(id);
  if (!inv) return;
  await Investigation.findByIdAndUpdate(id, { status: 'running', startedAt: new Date(), progress: 0, currentStage: stages[0] });
  const job = await JobRun.create({ investigation: id, stage: 'shared-product-pipeline', status: 'running', startedAt: new Date(), attempts: 1 });
  try {
    await setStage(id, 1);
    await setStage(id, 2);
    await setStage(id, 3);
    const claimTexts = [
      `The listing identifies the product as: ${inv.input.primary}`,
      ...(inv.input.brand ? [`The stated brand is ${inv.input.brand}.`] : []),
      ...(inv.input.seller ? [`The stated seller is ${inv.input.seller}.`] : [])
    ];
    for (const text of claimTexts) await Claim.create({ investigation: id, text });
    await setStage(id, 4);
    const queries = queriesFor(inv.input);
    const configured = Boolean(process.env.BRAVE_SEARCH_API_KEY);
    const collected = [];
    if (configured) {
      for (const query of queries) {
        try { const result = await searchWeb(query, Number(process.env.MAX_SEARCH_RESULTS || 8)); collected.push(...result.results); }
        catch (e) { console.warn('Search query failed:', e.message); }
      }
    }
    const unique = new Map();
    for (const item of collected) {
      try {
        const canonical = new URL(item.url); canonical.hash = ''; canonical.search = '';
        unique.set(canonical.toString(), { ...item, canonicalUrl: canonical.toString() });
      } catch {}
    }
    const saved = [];
    for (const item of unique.values()) {
      const doc = await Source.findOneAndUpdate(
        { investigation: id, canonicalUrl: item.canonicalUrl },
        { $setOnInsert: { investigation: id, ...item, provider: 'Brave Search', sourceType: 'web', retrievedAt: new Date() } },
        { upsert: true, new: true }
      );
      saved.push(doc);
    }
    await setStage(id, 5);
    // Search metadata is retained even when source pages block automated extraction.
    for (const source of saved.slice(0, 5)) {
      try {
        const fetched = await safeFetch(source.url);
        const excerpt = plainText(fetched.body);
        await Source.findByIdAndUpdate(source._id, { excerpt, fetchStatus: 'fetched', contentHash: crypto.createHash('sha256').update(excerpt).digest('hex') });
      } catch (e) {
        await Source.findByIdAndUpdate(source._id, { fetchStatus: e.status === 400 ? 'blocked' : 'failed' });
      }
    }
    await setStage(id, 6);
    // No model is allowed to infer a verdict from search snippets. Until a configured
    // evidence-assessment model is added, all dimensions remain explicitly unknown.
    await setStage(id, 7);
    const sourceDocs = await Source.find({ investigation: id }).select('_id');
    const report = await Report.create({
      investigation: id, version: 1,
      summary: configured
        ? 'Source discovery completed. Evidence was collected, but automated assessment is not configured; no authenticity or safety verdict has been made.'
        : 'Investigation created, but the search integration is not configured. No external evidence was retrieved and no verdict has been made.',
      findings: [
        { dimension: 'Product identity', status: 'insufficient', detail: 'Exact brand, model and variant could not yet be confirmed from validated evidence.' },
        { dimension: 'Authenticity indicators', status: 'insufficient', detail: 'Online research cannot conclusively authenticate a physical item.' },
        { dimension: 'Seller reliability', status: 'insufficient', detail: 'Independent seller identity and authorisation checks are not yet assessed.' },
        { dimension: 'Listing accuracy', status: 'insufficient', detail: 'Listing claims have not yet been compared against validated primary sources.' },
        { dimension: 'Safety and recalls', status: 'insufficient', detail: 'No conclusion about safety can be drawn from this investigation run.' },
        { dimension: 'Reviews', status: 'insufficient', detail: 'No review sample has been collected or assessed.' },
        { dimension: 'Price information', status: 'insufficient', detail: 'Comparable listings have not been normalised for exact variant and region.' }
      ],
      unknowns: ['Exact product variant', 'Physical item authenticity', 'Seller authorisation', 'Current safety and recall status'],
      limitations: [
        'A product identifier or online listing does not prove a physical item is genuine.',
        'Search snippets are discovery leads, not proof.',
        'Sources may block automated extraction or change over time.',
        'No AI evidence assessment is enabled in this build.'
      ],
      sourceIds: sourceDocs.map(s => s._id)
    });
    await Investigation.findByIdAndUpdate(id, {
      status: 'complete', progress: 7, currentStage: 'complete',
      steps: stages.map(name => ({ name, status: 'complete' })),
      completedAt: new Date(), lastCheckedAt: new Date()
    });
    await JobRun.findByIdAndUpdate(job._id, { status: 'complete', completedAt: new Date() });
    return report;
  } catch (error) {
    await Investigation.findByIdAndUpdate(id, { status: 'failed', errorMessage: 'The investigation could not finish. Please retry.', currentStage: 'failed' });
    await JobRun.findByIdAndUpdate(job._id, { status: 'failed', error: error.message, completedAt: new Date() });
    throw error;
  }
}
