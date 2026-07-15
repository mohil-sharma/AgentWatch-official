const fs = require('fs');
const file = 'src/demo.ts';
let content = fs.readFileSync(file, 'utf8');

const tabStart = '    <!-- AI Tool Discovery Tab -->\n        <div id="tab-shadowAI" class="hidden fade-in relative">';
const tabEnd = '            </div>\n        </div>\n'; // Risk assessment closing div + tab closing div

const startIndex = content.indexOf(tabStart);
if (startIndex === -1) {
  console.log('Could not find start of tab-shadowAI');
  process.exit(1);
}

// Find the end of the tab-shadowAI div
const endIndex = content.indexOf(tabEnd, startIndex) + tabEnd.length;
if (endIndex <= startIndex + tabEnd.length) {
  console.log('Could not find end of tab-shadowAI');
  process.exit(1);
}

const tabContent = content.substring(startIndex, endIndex);

// Remove it from the current location
content = content.substring(0, startIndex) + content.substring(endIndex);

// Find where to insert it.
// It should go before the closing </div> of the main p-6 container, which is right after tab-settings.
const insertPointSearchStr = '            <div id="settingsStatus" class="mt-4 text-xs font-mono h-4 text-center"></div>\n        </div>\n';
const insertIndex = content.indexOf(insertPointSearchStr);
if (insertIndex === -1) {
  console.log('Could not find insert point');
  process.exit(1);
}

const finalInsertIndex = insertIndex + insertPointSearchStr.length;
content = content.substring(0, finalInsertIndex) + '\n' + tabContent + content.substring(finalInsertIndex);

fs.writeFileSync(file, content);
console.log('Successfully moved tab-shadowAI in src/demo.ts');
