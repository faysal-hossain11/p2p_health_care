import { SafeHtmlDataPipe } from './safe-html-data.pipe';

describe('SafeHtmlDataPipe', () => {
  it('create an instance', () => {
    const pipe = new SafeHtmlDataPipe();
    expect(pipe).toBeTruthy();
  });
});
