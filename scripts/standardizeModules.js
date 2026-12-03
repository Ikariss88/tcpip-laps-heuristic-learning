import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const targetPath = path.resolve(__dirname, '../src/data/modulesData.js');

let content = fs.readFileSync(targetPath, 'utf8');

// Replace old image links with new unified image links
content = content.replace(/\/assets\/diagrams\/osi_tcp_models\.svg/g, '/assets/diagrams/osi_tcp_comparison.svg');
content = content.replace(/\/assets\/diagrams\/protocol_arp\.svg/g, '/assets/diagrams/arp_resolution.svg');
content = content.replace(/\/assets\/diagrams\/dns_resolver\.svg/g, '/assets/diagrams/dns_resolution.svg');
content = content.replace(/\/assets\/diagrams\/http_request_response\.svg/g, '/assets/diagrams/http_architecture.svg');
content = content.replace(/\/assets\/diagrams\/email_flow\.svg/g, '/assets/diagrams/email_ecosystem.svg');

// Replace any legacy Analogi labels
content = content.replace(/Analogi Praktis:/g, 'Analogi:');
content = content.replace(/Analogi Sederhana:/g, 'Analogi:');

// Replace unicode escape \u003e with >
content = content.replace(/\\u003e/g, '>');

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Successfully updated modulesData.js with standardized diagram paths and clean labels!');
