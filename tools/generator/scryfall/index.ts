import * as fs from 'fs';
import { generate } from './generate';

if (!fs.existsSync('./generated')) {
    fs.mkdirSync('./generated');
}

const args = new Set(process.argv.slice(2));

generate({ local: args.has('--local'), slim: args.has('--slim'), upload: args.has('--upload') })
    .then(() => console.log('Index ready'))
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
