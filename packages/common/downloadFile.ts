import axios from 'axios';
import type { Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import Progress from 'progress';
import prettyBytes from 'pretty-bytes';

export const downloadFile = async (url: string) => {
    const { data, headers } = await axios({
        url,
        method: 'GET',
        responseType: 'stream',
    });

    const download = async (writer: Writable) => {
        const totalLength = headers['content-length'] as string | undefined;
        if (!totalLength) {
            let currentBytes = 0;
            const prefix = 'Loaded: ';
            const isTTY = process.stdout.isTTY;
            process.stdout.write(`${prefix}${currentBytes} B${isTTY ? '' : '\n'}`);
            data.on('data', (chunk) => {
                currentBytes += chunk.length;
                if (isTTY) {
                    process.stdout.cursorTo(prefix.length);
                    process.stdout.clearLine(1);
                    process.stdout.write(`${prettyBytes(currentBytes)}`);
                }
            });
        } else {
            const progressBar = new Progress('-> downloading [:bar] :percent :etas', {
                width: 40,
                complete: '=',
                incomplete: ' ',
                renderThrottle: 1,
                total: parseInt(totalLength),
            });
            data.on('data', (chunk) => progressBar.tick(chunk.length));
        }

        await pipeline(data, writer);
        process.stdout.write('\n');
    };

    const destroy = () => data.destroy();

    return {
        headers,
        download,
        destroy,
    };
};
