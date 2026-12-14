import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'safeHtmlData'
})
export class SafeHtmlDataPipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }

}
