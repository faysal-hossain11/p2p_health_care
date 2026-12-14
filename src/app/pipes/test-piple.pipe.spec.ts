import { TestPiplePipe } from './test-piple.pipe';

describe('TestPiplePipe', () => {
  it('create an instance', () => {
    const pipe = new TestPiplePipe();
    expect(pipe).toBeTruthy();
  });
});
