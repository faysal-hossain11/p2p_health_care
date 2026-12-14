import { Component, Input } from '@angular/core';

export interface ManagementTeamMember {
  name?: string;
  role?: string;
  photo?: string;
  description?: string;
  credentials?: string[];
}

@Component({
  selector: 'app-management-team-card',
  templateUrl: './management-team-card.component.html',
  styleUrl: './management-team-card.component.css'
})
export class ManagementTeamCardComponent {
  @Input() data: ManagementTeamMember = {};

  get displayName(): string {
    return this.data.name || 'Management Team Member';
  }

  get displayRole(): string {
    return this.data.role || '';
  }

  get displayPhoto(): string {
    return this.data.photo || '';
  }

  get displayCredentials(): string[] {
    return this.data.credentials || [];
  }

  get displayDescription(): string {
    return this.data.description || '';
  }
}
