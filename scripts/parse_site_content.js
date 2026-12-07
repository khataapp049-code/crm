const fs = require('fs');
const path = require('path');

const homeHtml = fs.readFileSync(path.join(__dirname, 'homepage.html'), 'utf8');
const hampersHtml = fs.readFileSync(path.join(__dirname, 'hampers.html'), 'utf8');

console.log('=== HOMEPAGE ANALYSIS ===');
// Find title, meta
const titleMatch = homeHtml.match(/<title>(.*?)<\/title>/i);
console.log('Title:', titleMatch ? titleMatch[1] : 'N/A');

// Find all links
const links = [];
const linkRegex = /href=["'](.*?)["']/g;
let lm;
while ((lm = linkRegex.exec(homeHtml)) !== null) {
  if (!links.includes(lm[1])) links.push(lm[1]);
}
console.log('Links:', links);

// Find all images
const imgs = [];
const imgRegex = /src=["'](.*?)["']/g;
let im;
while ((im = imgRegex.exec(homeHtml)) !== null) {
  if (!imgs.includes(im[1])) imgs.push(im[1]);
}
console.log('Images on Homepage:', imgs);

// Find text snippets, headings
const headings = [];
const hRegex = /<h[1-4][^>]*>(.*?)<\/h[1-4]>/gis;
let hm;
while ((hm = hRegex.exec(homeHtml)) !== null) {
  headings.push(hm[1].replace(/<[^>]+>/g, '').trim());
}
console.log('Headings on Homepage:', headings);

console.log('\n=== HAMPERS PAGE ANALYSIS ===');
const hLinks = [];
while ((lm = linkRegex.exec(hampersHtml)) !== null) {
  if (!hLinks.includes(lm[1])) hLinks.push(lm[1]);
}
console.log('Hampers Links:', hLinks);

const hImgs = [];
while ((im = imgRegex.exec(hampersHtml)) !== null) {
  if (!hImgs.includes(im[1])) hImgs.push(im[1]);
}
console.log('Hampers Images:', hImgs);

const hHeadings = [];
while ((hm = hRegex.exec(hampersHtml)) !== null) {
  hHeadings.push(hm[1].replace(/<[^>]+>/g, '').trim());
}
console.log('Hampers Headings:', hHeadings);

// Find forms
const forms = hampersHtml.match(/<form[\s\S]*?<\/form>/gi) || [];
console.log('Forms on Hampers page count:', forms.length);
forms.forEach((f, idx) => {
  console.log(`Form ${idx + 1}:`, f);
});
