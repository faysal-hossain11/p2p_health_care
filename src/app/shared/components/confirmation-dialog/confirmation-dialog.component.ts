import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from "rxjs";


@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.css']
})
export class ConfirmationDialogComponent implements OnInit {

  onClose = new Subject();
  // public onClose: Subject<boolean> | undefined;
  title: string | undefined;
  title2: string | undefined;
  title3: string | undefined;

  @ViewChild("cancelField") cancelField: ElementRef | undefined;
  constructor(private _bsModalRef: BsModalRef) { }

  public ngOnInit(): void {
    this.onClose = new Subject();
    // setTimeout(() => { this.cancelField.nativeElement.focus() }, 500 / 60);
  }

  public onConfirm(): void {
    this.onClose.next(true);
    this._bsModalRef.hide();
  }

  public onCancel(): void {
    // this.onClose.next(false);
    this._bsModalRef.hide();
  }

}

