import { Writable } from 'node:stream';
import { expect, it } from 'vitest';
import { downloadFile } from './downloadFile';

it('waits for the index writer to finish before the file can be read', async () => {
    const { download } = await downloadFile('data:application/json,%7B%7D');
    const writer = new Writable({
        write(_chunk, _encoding, done) {
            setImmediate(done);
        },
    });
    await download(writer);
    expect(writer.writableFinished).toBe(true);
});

it('rejects a failed index write', async () => {
    const { download } = await downloadFile('data:application/json,%7B%7D');
    const writer = new Writable({
        write(_chunk, _encoding, done) {
            done(new Error('write failed'));
        },
    });
    await expect(download(writer)).rejects.toThrow('write failed');
});
