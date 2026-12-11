import test from 'node:test';
import assert from 'node:assert/strict';
import { identity, searchEngine, relevance, ddgLinks, bingLinks, extractListingDetails, extractPagePrices, buildPriceComparison, reviewMatch, reviewDedupeKey, mapLimit, normalizeClaimChecks, productMemoryKey, buildEvidenceCoverage, extractStructuredReviews, extractPlatformReviews, validateAnalysisResponse, needsBrowserRendering, mergeHistory } from '../src/services/investigationWorker.js';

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


test('does not treat opaque listing path IDs as product identity',()=>{
 const id=identity({inputType:'link',primary:'https://shop.example/product/dCqJUpQ7zSFxdjs6l'});
 assert.equal(id.searchName,'');
 assert.equal(id.terms.includes('dcqjupq7zsfxdjs6l'),false);
});
test('uses a resolved listing title for an opaque product URL',()=>{
 const id=identity({inputType:'link',primary:'https://shop.example/product/dCqJUpQ7zSFxdjs6l',productName:'Milton Duo Dlx 750 ml Steel Bottle',brand:'Milton'});
 assert.match(id.searchName,/Milton Duo Dlx 750 ml Steel Bottle/);
 assert.equal(id.terms.includes('dcqjupq7zsfxdjs6l'),false);
});
test('extracts product title, brand, model and offer from JSON-LD',()=>{
 const html='<title>Milton listing</title><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Product',name:'Milton Duo Dlx 750 ml Bottle',brand:{'@type':'Brand',name:'Milton'},model:'Duo Dlx',sku:'MD750',offers:{'@type':'Offer',price:'799',priceCurrency:'INR'}})+'</script>';
 const d=extractListingDetails(html,'https://shop.example/product/opaque',{});
 assert.equal(d.productName,'Milton Duo Dlx 750 ml Bottle');
 assert.equal(d.brand,'Milton');
 assert.equal(d.model,'Duo Dlx');
 assert.equal(d.offers[0].price,799);
});
test('extracts structured listing price without guessing plain-text prices',()=>{
 const html='<meta property="product:price:amount" content="799"><meta property="product:price:currency" content="INR">';
 const prices=extractPagePrices(html,'https://shop.example/product/123');
 assert.deepEqual(prices.map(p=>[p.amount,p.currency]),[[799,'INR']]);
 assert.deepEqual(extractPagePrices('<p>Only 499 today</p>','https://shop.example'),[]);
});

test('classifies review excerpts by product identity strength',()=>{
 const input={inputType:'details',primary:'Milton Duo Dlx 750 ml steel bottle',brand:'Milton'};
 assert.equal(reviewMatch('I bought the Milton Duo Dlx 750 ml steel bottle last month and it is good.',input).status,'likely');
 assert.equal(reviewMatch('I bought a Milton bottle last month and it is good.',input).status,'excluded');
 assert.equal(reviewMatch('I bought a Milton Duo bottle last month and it is good.',input).status,'uncertain');
 assert.equal(reviewMatch('I bought a completely different product last month and it is good.',input).status,'excluded');
});
test('deduplicates identical review text regardless of whitespace and case',()=>{
 assert.equal(reviewDedupeKey('I bought this bottle and it works well.'),reviewDedupeKey('  I BOUGHT this bottle, and it works well. '));
 assert.notEqual(reviewDedupeKey('I bought this bottle and it works well.'),reviewDedupeKey('I bought this bottle and it leaks.'));
});

test('extracts product identity with structured price offers',()=>{
 const product={'@type':'Product',name:'Milton Duo Dlx Bottle',brand:{name:'Milton'},model:'Duo Dlx',sku:'MD750',gtin13:'8901234567890',offers:{price:'799',priceCurrency:'INR',availability:'https://schema.org/InStock',seller:{name:'Example Seller'}}};
 const html='<script type="application/ld+json">'+JSON.stringify(product)+'</script>';
 const price=extractPagePrices(html,'https://shop.example/item')[0];
 assert.equal(price.model,'Duo Dlx');
 assert.equal(price.sku,'MD750');
 assert.equal(price.seller,'Example Seller');
});
test('only exact product variants are marked comparable in price comparison',()=>{
 const listing={brand:'Milton',productName:'Milton Duo Dlx 750 ml Steel Bottle',model:'Duo Dlx',sku:'MD750',gtin:'8901234567890'};
 const evidence=[{id:'s1',platform:'Marketplace',title:'Exact match',prices:[{amount:799,currency:'INR',brand:'Milton',productName:'Milton Duo Dlx Bottle',model:'Duo Dlx',sku:'MD750',gtin:'8901234567890'}]},{id:'s2',platform:'Marketplace',title:'Uncertain match',prices:[{amount:499,currency:'INR',brand:'Milton',productName:'Milton Bottle'}]}];
 const prices=buildPriceComparison(listing,evidence);
 assert.equal(prices[0].identityStatus,'exact');
 assert.equal(prices[0].comparable,true);
 assert.equal(prices[1].identityStatus,'uncertain');
 assert.equal(prices[1].comparable,false);
});

test('mapLimit preserves result order while respecting concurrency bound',async()=>{
 let active=0,maxActive=0;
 const results=await mapLimit([1,2,3,4,5,6],2,async value=>{
  active++;maxActive=Math.max(maxActive,active);
  await new Promise(resolve=>setTimeout(resolve,5));
  active--;return value*2;
 });
 assert.deepEqual(results,[2,4,6,8,10,12]);
 assert.equal(maxActive,2);
});

test('downgrades unsupported manufacturer and independent claims',()=>{
 const sources=[{id:'one',url:'https://random-review-site.example/page',text:'A claim about capacity'}];
 const claims=normalizeClaimChecks([{claim:'Keeps water cold for 24 hours',status:'manufacturer-stated',sourceIds:['one']},{claim:'Leak proof',status:'independently-supported',sourceIds:['one']},{claim:'Made from steel',status:'supported',sourceIds:['missing']}],sources,'Milton');
 assert.deepEqual(claims.map(x=>x.status),['unverified','unverified','unverified']);
});
test('allows independent claim support only across distinct source hosts',()=>{
 const sources=[{id:'one',url:'https://review-a.example/item'},{id:'two',url:'https://review-b.example/item'}];
 const claims=normalizeClaimChecks([{claim:'Capacity is 750 ml',status:'independently-supported',sourceIds:['one','two']}],sources,'Milton');
 assert.equal(claims[0].status,'independently-supported');
});

test('product memory identity prefers stable GTIN identifiers',()=>{
 const a=productMemoryKey({brand:'Milton',productName:'Milton Duo Dlx Bottle',gtin:'8901234567890'});
 const b=productMemoryKey({brand:'Milton',productName:'Milton Bottle Updated Title',gtin:'8901234567890'});
 const other=productMemoryKey({brand:'Milton',productName:'Milton Duo Dlx Bottle',gtin:'8901234567891'});
 assert.equal(a,b);
 assert.notEqual(a,other);
});

test('does not mistake anti-bot or generic store pages for product identity',()=>{
 const blocked=extractListingDetails('<title>Robot Check</title>','https://shop.example/product/opaque',{});
 const generic=extractListingDetails('<title>Amazon.in: Shop Online</title>','https://amazon.in/product/opaque',{});
 assert.equal(blocked.productName,'');
 assert.equal(generic.productName,'');
});

test('builds transparent source, review, price and claim coverage metrics',()=>{
 const coverage=buildEvidenceCoverage(
  [{fetchStatus:'retrieved',platform:'Reddit',renderedWithBrowser:true},{fetchStatus:'excluded',platform:'Amazon'},{fetchStatus:'unavailable',platform:'Flipkart'}],
  [{reviewIdentityStatus:'exact'},{reviewIdentityStatus:'likely'},{reviewIdentityStatus:'uncertain'}],
  [{comparable:true,identityStatus:'exact'},{comparable:false,identityStatus:'likely'}],
  [{status:'manufacturer-stated'},{status:'unverified'}],
  [{provider:'Google',queriesAttempted:4,resultsReturned:7,errors:[{query:'x',error:'blocked'}]},{provider:'Bing',queriesAttempted:4,resultsReturned:3,errors:[]}]);
 assert.deepEqual(coverage.sources,{discovered:3,retrieved:1,partial:0,unavailable:1,excluded:1,failed:0});
 assert.equal(coverage.browserRenderedSources,1);
 assert.deepEqual(coverage.reviews,{exact:1,likely:1,uncertain:1,excluded:0});
 assert.deepEqual(coverage.prices,{total:2,comparable:1,likely:1,uncertain:0});
 assert.equal(coverage.claims.independentlySupported,0);
 assert.deepEqual(coverage.search,{providers:2,queriesAttempted:8,candidateResults:10,providerErrors:1});
 assert.deepEqual(coverage.platforms,{Reddit:1,Amazon:1,Flipkart:1});
});

test('extracts structured JSON-LD reviews with rating and date without inventing purchase verification',()=>{
 const review={ '@type':'Review',reviewBody:'I bought the Milton Duo Dlx 750 ml steel bottle and used it every day for several weeks. The bottle feels sturdy and the lid has remained secure during my commute.',datePublished:'2026-11-20',reviewRating:{'@type':'Rating',ratingValue:'4'} };
 const html='<script type="application/ld+json">'+JSON.stringify({'@type':'Product',name:'Milton Duo Dlx bottle',review})+'</script>';
 const rows=extractStructuredReviews(html,'Milton Duo Dlx bottle',{inputType:'details',primary:'Milton Duo Dlx 750 ml steel bottle',brand:'Milton'});
 assert.equal(rows.length,1);
 assert.equal(rows[0].rating,'4');
 assert.equal(rows[0].reviewDate.toISOString(),'2026-11-20T00:00:00.000Z');
 assert.equal(rows[0].verifiedPurchase,null);
 assert.equal(rows[0].identity.status,'likely');
});
test('ignores short or unrelated structured review content',()=>{
 const html='<script type="application/ld+json">'+JSON.stringify({'@type':'Product',review:[{'@type':'Review',reviewBody:'Nice product.'},{'@type':'Review',reviewBody:'I bought a different brand phone and used it for a month. It has a bright screen but the battery is average.'}]})+'</script>';
 const rows=extractStructuredReviews(html,'Product reviews',{inputType:'details',primary:'Milton Duo Dlx steel bottle',brand:'Milton'});
 assert.equal(rows.length,0);
});

test('validates and bounds Ollama report fields before persistence',()=>{
 const result=validateAnalysisResponse({summary:'  Evidence summary  ',overallAssessment:'High risk',findings:[{area:'Durability',claim:'The lid may leak',sourceIds:['abc'],severity:'high'}],unknowns:['Unknown'],limitations:['Limited sample'],reviewSummary:{summary:'Small sample'},claimChecks:[{claim:'Leakproof'}],extra:'ignored'});
 assert.equal(result.summary,'Evidence summary');
 assert.equal(result.findings.length,1);
 assert.deepEqual(result.findings[0].sourceIds,['abc']);
 assert.deepEqual(result.reviewSummary,{summary:'Small sample'});
 assert.equal(result.claimChecks.length,1);
 assert.equal(Object.hasOwn(result,'extra'),false);
});
test('rejects non-object Ollama responses',()=>{
 assert.throws(()=>validateAnalysisResponse(null),/JSON object/);
 assert.throws(()=>validateAnalysisResponse([]),/JSON object/);
});

test('extracts review text from platform-specific review containers',()=>{
 const input={inputType:'details',primary:'Milton Duo Dlx 750 ml steel bottle',brand:'Milton'};
 const review='I bought the Milton Duo Dlx 750 ml steel bottle for my daily commute and have used it for several weeks. The lid stays secure and the steel body feels sturdy.';
 const cases=[
  ['www.amazon.in','<div data-hook="review">'+review+' Verified Purchase</div>',true],
  ['www.flipkart.com','<div class="t-ZTKy">'+review+'</div>',null],
  ['www.reddit.com','<shreddit-comment data-testid="comment">'+review+'</shreddit-comment>',null],
  ['www.trustpilot.com','<p data-service-review-text-typography>'+review+'</p>',null],
  ['www.mouthshut.com','<div class="review-content">'+review+'</div>',null],
  ['www.youtube.com','<yt-attributed-string id="content-text">'+review+'</yt-attributed-string>',null]
 ];
 for(const [host,html,verified] of cases){
  const rows=extractPlatformReviews(html,host,input);
  assert.equal(rows.length,1,host);
  assert.match(rows[0].text,/Milton Duo Dlx/);
  assert.equal(rows[0].verifiedPurchase,verified,host);
 }
});
test('does not create platform review records from unrelated or short fragments',()=>{
 const html='<p data-service-review-text-typography>Nice product.</p><p data-service-review-text-typography>I bought a different brand phone and used it for a month. It has a bright screen but the battery is average.</p>';
 assert.deepEqual(extractPlatformReviews(html,'www.trustpilot.com',{inputType:'details',primary:'Milton Duo Dlx steel bottle',brand:'Milton'}),[]);
});

test('flags JavaScript shells and bot challenges for optional browser rendering',()=>{
 assert.equal(needsBrowserRendering('<html><head><title>Enable JavaScript</title></head><body>Please enable JavaScript</body></html>'),true);
 assert.equal(needsBrowserRendering('<html><head><title>Just a moment...</title></head><body>Checking your browser</body></html>'),true);
 assert.equal(needsBrowserRendering('<html><head><title>Milton Duo Dlx Bottle</title></head><body>'+('Milton Duo Dlx bottle product details '.repeat(30))+'</body></html>'),false);
});

test('merges product review and claim history by stable keys and keeps latest observations',()=>{
 const old=[{historyKey:'review-1',excerpt:'Older text',lastSeenAt:'2026-01-01T00:00:00.000Z'},{historyKey:'claim-1',claim:'Capacity is 750 ml',lastSeenAt:'2026-01-01T00:00:00.000Z'}];
 const incoming=[{historyKey:'review-1',excerpt:'Updated text',lastSeenAt:'2026-02-01T00:00:00.000Z'},{historyKey:'review-2',excerpt:'Second review',lastSeenAt:'2026-02-01T00:00:00.000Z'}];
 const merged=mergeHistory(old,incoming,10);
 assert.equal(merged.length,3);
 assert.equal(merged.find(x=>x.historyKey==='review-1').excerpt,'Updated text');
 assert.equal(merged.find(x=>x.historyKey==='review-2').excerpt,'Second review');
});
test('bounds stored product history to the newest entries',()=>{
 const rows=Array.from({length:8},(_,i)=>({historyKey:String(i),lastSeenAt:new Date(2026,0,i+1)}));
 const merged=mergeHistory([],rows,3);
 assert.deepEqual(merged.map(x=>x.historyKey),['5','6','7']);
});

test('does not count brand and generic category terms as a product identity match',()=>{
 const input={inputType:'details',primary:'Milton Duo Dlx 750 ml steel bottle',brand:'Milton'};
 assert.equal(relevance('Milton | Homeware and Kitchenware Products Online water bottles and flasks',input).accepted,false);
 assert.equal(relevance('John Milton - Wikipedia biography and poetry',input).accepted,false);
 assert.equal(relevance('Hamilton India houseware and cookware brands',input).accepted,false);
 assert.equal(relevance('Milton Duo Dlx 750 ml steel bottle product specifications and reviews',input).accepted,true);
});
