import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { OrganizationService } from '../_core/service/organization.service';

interface OrganizationMember {
  id: number;
  sectionId: number;
  name: string;
  designation?: string;
  description?: string;
  image?: string;
  imageUrl?: string;
  details?: string[] | string;
  sortOrder: number;
  isActive: boolean;
}

interface OrganizationGroup {
  id: number;
  parentId: number;
  title: string;
  subtitle?: string;
  sortOrder: number;
  isActive: boolean;
  members: OrganizationMember[];
}

interface OrganizationSection {
  id: number;
  title: string;
  subtitle?: string;
  sortOrder: number;
  isActive: boolean;
  members: OrganizationMember[];
  groups: OrganizationGroup[];
}

type EditorType = 'section' | 'group' | 'member' | null;

@Component({
  selector: 'app-organization',
  templateUrl: './organization.component.html',
  styleUrl: './organization.component.css'
})
export class OrganizationComponent implements OnInit {
  sections: OrganizationSection[] = [];
  loading = false;
  editorType: EditorType = null;
  editingId: number | null = null;

  sectionForm = this.emptySectionForm();
  groupForm = this.emptyGroupForm();
  memberForm = this.emptyMemberForm();
  selectedMemberImage: File | null = null;
  memberImagePreview = '';

  constructor(
    private organizationService: OrganizationService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadOrganization();
  }

  loadOrganization(): void {
    this.loading = true;
    this.organizationService.getOrganization().subscribe({
      next: response => {
        this.sections = response?.data ?? [];
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.toastr.error(error?.error?.info?.message || 'Could not load organization data.');
      }
    });
  }

  openNewSection(): void {
    this.editorType = 'section';
    this.editingId = null;
    this.sectionForm = this.emptySectionForm();
  }

  editSection(section: OrganizationSection): void {
    this.editorType = 'section';
    this.editingId = section.id;
    this.sectionForm = {
      title: section.title,
      subtitle: section.subtitle || '',
      sortOrder: section.sortOrder ?? 0,
      isActive: !!section.isActive
    };
  }

  openNewGroup(sectionId: number): void {
    this.editorType = 'group';
    this.editingId = null;
    this.groupForm = { ...this.emptyGroupForm(), parentId: sectionId };
  }

  editGroup(group: OrganizationGroup): void {
    this.editorType = 'group';
    this.editingId = group.id;
    this.groupForm = {
      parentId: group.parentId,
      title: group.title,
      subtitle: group.subtitle || '',
      sortOrder: group.sortOrder ?? 0,
      isActive: !!group.isActive
    };
  }

  openNewMember(groupId: number): void {
    this.editorType = 'member';
    this.editingId = null;
    this.memberForm = { ...this.emptyMemberForm(), sectionId: groupId };
    this.selectedMemberImage = null;
    this.memberImagePreview = '';
  }

  editMember(member: OrganizationMember): void {
    this.editorType = 'member';
    this.editingId = member.id;
    const details = Array.isArray(member.details)
      ? member.details
      : typeof member.details === 'string' ? [member.details] : [];
    this.memberForm = {
      sectionId: member.sectionId,
      name: member.name,
      designation: member.designation || '',
      description: member.description || '',
      image: member.image || '',
      imageUrl: member.imageUrl || member.image || '',
      detailsText: details.join('\n'),
      sortOrder: member.sortOrder ?? 0,
      isActive: !!member.isActive
    };
    this.selectedMemberImage = null;
    this.memberImagePreview = this.memberForm.imageUrl;
  }

  onMemberImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.toastr.warning('Choose a JPG, PNG, or WebP image.');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.toastr.warning('The image must be 5 MB or smaller.');
      input.value = '';
      return;
    }
    if (this.memberImagePreview.startsWith('blob:')) URL.revokeObjectURL(this.memberImagePreview);
    this.selectedMemberImage = file;
    this.memberImagePreview = URL.createObjectURL(file);
  }

  saveSection(): void {
    const request = this.editingId
      ? this.organizationService.updateSection(this.editingId, this.sectionForm)
      : this.organizationService.createSection(this.sectionForm);
    this.save(request, 'Section saved.');
  }

  saveGroup(): void {
    const request = this.editingId
      ? this.organizationService.updateGroup(this.editingId, this.groupForm)
      : this.organizationService.createGroup(this.groupForm);
    this.save(request, 'Group saved.');
  }

  saveMember(): void {
    const payload = new FormData();
    payload.append('sectionId', String(this.memberForm.sectionId));
    payload.append('name', this.memberForm.name);
    payload.append('designation', this.memberForm.designation);
    payload.append('description', this.memberForm.description);
    payload.append('image', this.memberForm.image);
    payload.append('details', JSON.stringify(
      this.memberForm.detailsText.split(/\r?\n/).map((line: string) => line.trim()).filter(Boolean)
    ));
    payload.append('sortOrder', String(this.memberForm.sortOrder));
    payload.append('isActive', String(this.memberForm.isActive));
    if (this.selectedMemberImage) payload.append('imageFile', this.selectedMemberImage);
    const request = this.editingId
      ? this.organizationService.updateMember(this.editingId, payload)
      : this.organizationService.createMember(payload);
    this.save(request, 'Member saved.');
  }

  deleteSection(section: OrganizationSection): void {
    if (!window.confirm(`Delete "${section.title}" and all its groups and members?`)) return;
    this.remove(this.organizationService.deleteSection(section.id), 'Section deleted.');
  }

  deleteGroup(group: OrganizationGroup): void {
    if (!window.confirm(`Delete "${group.title}" and all its members?`)) return;
    this.remove(this.organizationService.deleteGroup(group.id), 'Group deleted.');
  }

  deleteMember(member: OrganizationMember): void {
    if (!window.confirm(`Delete "${member.name}"?`)) return;
    this.remove(this.organizationService.deleteMember(member.id), 'Member deleted.');
  }

  closeEditor(): void {
    if (this.memberImagePreview.startsWith('blob:')) URL.revokeObjectURL(this.memberImagePreview);
    this.editorType = null;
    this.editingId = null;
    this.selectedMemberImage = null;
    this.memberImagePreview = '';
  }

  private save(request: any, message: string): void {
    request.subscribe({
      next: () => {
        this.toastr.success(message);
        this.closeEditor();
        this.loadOrganization();
      },
      error: (error: HttpErrorResponse) => this.toastr.error(error?.error?.info?.message || 'Could not save organization data.')
    });
  }

  private remove(request: any, message: string): void {
    request.subscribe({
      next: () => {
        this.toastr.success(message);
        this.loadOrganization();
      },
      error: (error: HttpErrorResponse) => this.toastr.error(error?.error?.info?.message || 'Could not delete organization data.')
    });
  }

  private emptySectionForm() {
    return { title: '', subtitle: '', sortOrder: 0, isActive: true };
  }

  private emptyGroupForm() {
    return { parentId: 0, title: '', subtitle: '', sortOrder: 0, isActive: true };
  }

  private emptyMemberForm() {
    return {
      sectionId: 0,
      name: '',
      designation: '',
      description: '',
      image: '',
      imageUrl: '',
      detailsText: '',
      sortOrder: 0,
      isActive: true
    };
  }
}
