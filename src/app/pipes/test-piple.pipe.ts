import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'testPiple'
})
export class TestPiplePipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
