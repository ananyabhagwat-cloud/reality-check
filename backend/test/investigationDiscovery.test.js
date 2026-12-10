import test from 'node:test';
import assert from 'node:assert/strict';
import { identity, searchEngine, relevance, ddgLinks, bingLinks } from '../src/services/investigationWorker.js';

test('extracts Amazon ASIN and readable product name from listing URL',()=>{
 const id=identity({inputType:'link',primary:'https://www.amazon.in/Wireless-Microphone-Bluetooth-Recording/dp/B0H2LPV5B3'});
 assert.equal(id.asin,'B0H2LPV5B3');
 assert.match(id.searchName,/Wireless Microphone Bluetooth Recording/i);
});
test('recognizes search result pages and does not accept them as evidence',()=>{
 for(const url of ['https://www.google.com/search?q=x','https://www.bing.com/search?q=x','https://html.duckduckgo.com/html/?q=x']) assert.equal(searchEngine(url),true);
 assert.equal(searchEngine('https://www.reddit.com/r/IndiaTech/comments/example'),false);
});
test('accepts exact ASIN even when page title is generic',()=>{
 const input={inputType:'link',primary:'https://www.amazon.in/dp/B0H2LPV5B3'};
 assert.equal(relevance('Customer reviews and product details for B0H2LPV5B3',input).accepted,true);
});
test('does not accept unrelated tutorial pages as product evidence',()=>{
 const input={inputType:'details',primary:'Milton Duo Dlx 750 ml steel bottle',brand:'Milton'};
 assert.equal(relevance('How HTTPS works: a beginner tutorial about web security',input).accepted,false);
});
test('accepts relevant body text even when the page title is generic',()=>{
 const input={inputType:'details',primary:'Duo Dlx 750 ml steel bottle',brand:'Milton'};
 assert.equal(relevance('Customer discussion: Milton Duo Dlx 750 ml steel bottle keeps water cold during travel',input).accepted,true);
});
test('extracts destination URL from DuckDuckGo redirect',()=>{
 const target='https://www.reddit.com/r/IndiaTech/comments/example';
 const html='<a href="//duckduckgo.com/l/?uddg='+encodeURIComponent(target)+'&amp;rut=abc">Milton bottle owner discussion</a>';
 const links=ddgLinks(html,'https://html.duckduckgo.com/html/');
 assert.equal(links[0]?.url,target);
});
test('parses Bing RSS destination links',()=>{
 const xml='<rss><channel><item><title>Product discussion</title><link>https://www.reddit.com/r/example/comments/123</link></item></channel></rss>';
 assert.equal(bingLinks(xml)[0]?.url,'https://www.reddit.com/r/example/comments/123');
});
