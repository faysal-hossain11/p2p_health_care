import { Component, OnInit } from '@angular/core';
import { KeyPointsService } from '../../../admin-panel/_core/service/key-points.service';
import { LookupService } from '../../../admin-panel/_core/service/lookup.service';

interface NightLabInvestigation {
  id?: number;
  iconClass: string;
  title: string;
  subtitle: string;
  description: string;
  alertText: string;
  orderNo?: number;
  activeStatus?: number | boolean;
}

@Component({
  selector: 'app-night-lab',
  templateUrl: './night-lab.component.html',
  styleUrl: './night-lab.component.css'
})
export class NightLabComponent implements OnInit {
  investigationsTitle = 'Overnight investigations';
  investigationsSubtitle = 'Your doctor selects tests based on your condition.';

  investigations: NightLabInvestigation[] = [
    {
      iconClass: 'bi bi-fullscreen',
      title: 'Emergency CT scan',
      subtitle: 'Stroke & head injury',
      description: 'Helps assess brain bleeding and head injuries. Sudden weakness or slurred speech needs emergency care.',
      alertText: 'A normal early CT does not rule out stroke.'
    },
    {
      iconClass: 'bi bi-heart-pulse',
      title: 'Electrocardiogram (ECG)',
      subtitle: 'Initial MI screening',
      description: 'An initial test for heart rhythm and signs of a heart attack when there is chest pain, pressure or palpitations.',
      alertText: 'A normal ECG does not rule out MI; repeat ECG and troponin I may be needed.'
    },
    {
      iconClass: 'bi bi-flask',
      title: 'Pathology tests',
      subtitle: 'Critical blood tests',
      description: 'Troponin I, creatinine, electrolytes and blood glucose support assessment of heart injury, kidney function and urgent conditions.',
      alertText: 'Confirm specific tests and reporting times by phone.'
    },
    {
      iconClass: 'bi bi-upc-scan',
      title: 'X-ray',
      subtitle: 'Accident injuries · RTA',
      description: 'Doctor-guided imaging for chest, bone and leg injuries or suspected fractures after a road traffic accident.',
      alertText: 'Abdominal injuries may need CT or ultrasound. Mention pregnancy before testing.'
    },
    {
      iconClass: 'bi bi-water',
      title: 'Ultrasound',
      subtitle: 'Abdominal & pregnancy assessment',
      description: 'Assesses abdominal pain, pregnancy location and fetal heartbeat when there is bleeding, suspected IVD or fetal distress, as advised by a doctor.',
      alertText: 'Urgent pregnancy problems need immediate medical care, not a wait for a scan.'
    }
  ];


  visitSteps = [
    {
      icon: 'bi bi-telephone',
      text: 'Confirm test availability, preparation and charges by phone.'
    },
    {
      icon: 'bi bi-file-earmark-text',
      text: 'Bring your prescription, previous reports and medicine list.'
    },
    {
      icon: 'bi bi-clipboard2-pulse',
      text: 'Mention pregnancy, kidney problems or allergies. Do not stop medicines on your own.'
    }
  ];  

  constructor(
    private lookupService: LookupService,
    private keyPointsService: KeyPointsService
  ) { }

  ngOnInit(): void {
    this.loadNightLabInvestigations();
  }

  private loadNightLabInvestigations(): void {
    this.lookupService.findByTypeNos({ nos: [114] }).subscribe({
      next: (lookupResponse: any) => {
        const nightLabLookup = (lookupResponse?.data ?? [])
          .find((lookup: any) => lookup.lookupType === 114);

        if (!nightLabLookup?.id) {
          console.error('Night Lab lookup type 114 is not available');
          return;
        }

        this.investigationsTitle = nightLabLookup.lookupTitle || this.investigationsTitle;
        this.investigationsSubtitle = nightLabLookup.shortDescription || this.investigationsSubtitle;

        this.keyPointsService.getGridById({ id: nightLabLookup.id }).subscribe({
          next: (keyPointsResponse: any) => {
            const keyPoints = (keyPointsResponse?.data?.rows ?? [])
              .filter((item: any) => item.activeStatus)
              .sort((a: any, b: any) => (a.orderNo ?? 0) - (b.orderNo ?? 0));

            if (keyPoints.length) {
              this.investigations = keyPoints.map((item: any) =>
                this.toInvestigation(item)
              );
            }
          },
          error: error => {
            console.error('Failed to load Night Lab key points', error);
          }
        });
      },
      error: error => {
        console.error('Failed to load Night Lab lookup', error);
      }
    });
  }

  /** Accepts "bi bi-flask", "bi-flask" or a Font Awesome class ("fa-solid fa-flask"). */
  private normalizeIcon(icon: string | null | undefined): string {
    const value = (icon || '').trim();
    if (!value) return 'bi bi-activity';
    return /^bi-/.test(value) ? `bi ${value}` : value;
  }

  private toInvestigation(item: any): NightLabInvestigation {
    const descriptionParts = (item.shortDescription || '')
      .split(/\r?\n/)
      .map((part: string) => part.trim())
      .filter((part: string) => part.length > 0);
    const alertText = descriptionParts.slice(2).join(' ').replace(/^Note:\s*/i, '');

    return {
      id: item.id,
      iconClass: this.normalizeIcon(item.icon),
      title: item.keyTitle || '',
      subtitle: descriptionParts[0] || '',
      description: descriptionParts[1] || '',
      alertText,
      orderNo: item.orderNo,
      activeStatus: item.activeStatus
    };
  }

}
