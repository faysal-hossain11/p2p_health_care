import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { SymptomAnalysisModel } from '../../models/symptom-checker.model';

type ChecklistAnswer = 'yes' | 'no' | 'not-sure';
type ChecklistQuestionKind = 'Symptoms' | 'Known risk factor';
type CheckerTab = 'checklists' | 'ai';

interface ChecklistQuestion {
  id: string;
  text: string;
  kind: ChecklistQuestionKind;
}

interface ChecklistCondition {
  id: string;
  title: string;
  summary: string;
  description: string;
  icon: string;
  sourceUrl: string;
  nextSteps: string;
  questions: ChecklistQuestion[];
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly 0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface BrowserSpeechRecognitionConstructor {
  new(): BrowserSpeechRecognition;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSymptomAnalysis(value: unknown): value is SymptomAnalysisModel {
  if (!isRecord(value)) return false;
  return typeof value['urgency'] === 'string' &&
    typeof value['urgencyText'] === 'string' &&
    typeof value['specialists'] === 'string' &&
    Array.isArray(value['tests']) &&
    value['tests'].every((test: unknown) =>
      isRecord(test) &&
      typeof test['name'] === 'string' &&
      typeof test['priority'] === 'string' &&
      typeof test['priorityClass'] === 'string' &&
      typeof test['category'] === 'string' &&
      typeof test['desc'] === 'string' &&
      typeof test['icon'] === 'string'
    );
}

@Component({
  selector: 'app-symptomps-checker',
  templateUrl: './symptomps-checker.component.html',
  styleUrl: './symptomps-checker.component.css'
})
export class SymptompsCheckerComponent implements OnDestroy {
  readonly conditions: ChecklistCondition[] = [
    {
      id: 'breast',
      title: 'Breast cancer',
      summary: 'New changes in the breast or armpit',
      description: 'Breast changes can have many causes. A new or persistent change should be discussed with a healthcare professional.',
      icon: 'bi-ribbon',
      sourceUrl: 'https://www.nhs.uk/conditions/breast-cancer-in-women/symptoms-of-breast-cancer-in-women/',
      nextSteps: 'Arrange a prompt medical appointment for a new lump, breast change, or unusual nipple discharge. A clinician can assess the change and decide whether tests are needed.',
      questions: [
        { id: 'breast-lump', text: 'Have you noticed a new lump or swelling in the breast or armpit?', kind: 'Symptoms' },
        { id: 'breast-skin', text: 'Is there new skin dimpling, puckering or redness?', kind: 'Symptoms' },
        { id: 'breast-nipple', text: 'Has a nipple newly turned inward or developed unusual discharge?', kind: 'Symptoms' },
        { id: 'breast-family-history', text: 'Does a close relative have a history of breast or ovarian cancer?', kind: 'Known risk factor' },
        { id: 'breast-shape', text: 'Has the size or shape of a breast changed?', kind: 'Symptoms' },
        { id: 'breast-thickening', text: 'Is any area of the breast thicker or harder than the rest?', kind: 'Symptoms' },
        { id: 'breast-rash', text: 'Is there a rash, crusting or scaly skin on or around the nipple?', kind: 'Symptoms' },
        { id: 'breast-colour', text: 'Has the colour of the skin on the breast changed?', kind: 'Symptoms' }
      ]
    },
    {
      id: 'colorectal',
      title: 'Colorectal cancer',
      summary: 'Bowel habit, bleeding and abdominal changes',
      description: 'These symptoms can have many causes, including haemorrhoids. Screening may be needed based on age and family history even without symptoms.',
      icon: 'bi-activity',
      sourceUrl: 'https://www.nhs.uk/conditions/bowel-cancer/symptoms/',
      nextSteps: 'Contact a healthcare professional about rectal bleeding, persistent bowel changes, or other ongoing symptoms. They can assess your symptoms and advise whether further tests or screening based on your age and family history are appropriate.',
      questions: [
        { id: 'bowel-blood', text: 'Have you noticed blood in your stool or rectal bleeding?', kind: 'Symptoms' },
        { id: 'bowel-habit', text: 'Is there a new, persistent change in your bowel habits, such as diarrhoea or constipation?', kind: 'Symptoms' },
        { id: 'bowel-weight-pain', text: 'Have you had unexplained weight loss or ongoing abdominal pain?', kind: 'Symptoms' },
        { id: 'bowel-family-history', text: 'Does a close relative have a history of colorectal cancer or bowel polyps?', kind: 'Known risk factor' },
        { id: 'bowel-lump', text: 'Can you feel a lump in your tummy?', kind: 'Symptoms' },
        { id: 'bowel-bloating', text: 'Have you had bloating for a long time?', kind: 'Symptoms' },
        { id: 'bowel-fatigue', text: 'Do you feel unusually tired or short of breath?', kind: 'Symptoms' },
        { id: 'bowel-incomplete-emptying', text: 'Do you feel the need to poo even after you have just been?', kind: 'Symptoms' }
      ]
    },
    {
      id: 'diabetes',
      title: 'Diabetes',
      summary: 'Possible symptoms and risk factors for type 2 diabetes',
      description: 'Type 2 diabetes may have no noticeable symptoms. This checklist cannot confirm diabetes; diagnosis requires blood testing.',
      icon: 'bi-droplet-half',
      sourceUrl: 'https://www.nhs.uk/conditions/type-2-diabetes/symptoms/',
      nextSteps: 'If you have symptoms or risk factors, speak with a healthcare professional about whether blood testing is appropriate. Only a blood test can confirm diabetes.',
      questions: [
        { id: 'diabetes-thirst-urination', text: 'Are you more thirsty or urinating more often than usual?', kind: 'Symptoms' },
        { id: 'diabetes-weight-fatigue', text: 'Have you had unexplained weight loss or unusual tiredness?', kind: 'Symptoms' },
        { id: 'diabetes-vision-wounds', text: 'Have you noticed blurred vision or wounds that heal slowly?', kind: 'Symptoms' },
        { id: 'diabetes-risk-history', text: 'Is there a family history of diabetes, previous high blood sugar, or a history of gestational diabetes?', kind: 'Known risk factor' },
        { id: 'diabetes-hunger', text: 'Have you been feeling hungrier than usual?', kind: 'Symptoms' },
        { id: 'diabetes-unexplained-fatigue', text: 'Have you been feeling unusually tired without a clear reason?', kind: 'Symptoms' },
        { id: 'diabetes-blurred-vision', text: 'Have you noticed blurred vision?', kind: 'Symptoms' },
        { id: 'diabetes-tingling', text: 'Do you have numbness or tingling in your hands or feet?', kind: 'Symptoms' }
      ]
    },
    {
      id: 'hypertension',
      title: 'Hypertension',
      summary: 'Blood pressure readings and factors associated with high blood pressure',
      description: 'High blood pressure usually has no symptoms. Headaches or their absence cannot identify it; properly measured blood pressure is needed.',
      icon: 'bi-heart-pulse',
      sourceUrl: 'https://www.nhs.uk/conditions/high-blood-pressure-hypertension/',
      nextSteps: 'Arrange a properly measured blood pressure check or discuss your readings with a healthcare professional. This checklist cannot diagnose high blood pressure.',
      questions: [
        { id: 'bp-repeated-high-readings', text: 'Have you had high blood pressure readings on more than one occasion?', kind: 'Known risk factor' },
        { id: 'bp-diagnosis-monitoring', text: 'Have you previously been diagnosed with high blood pressure or missed monitoring?', kind: 'Known risk factor' },
        { id: 'bp-family-history', text: 'Does a close family member have high blood pressure?', kind: 'Known risk factor' },
        { id: 'bp-health-conditions', text: 'Do you have kidney disease, diabetes, or sleep apnoea?', kind: 'Known risk factor' },
        { id: 'bp-salt', text: 'Do you eat a lot of salt?', kind: 'Known risk factor' },
        { id: 'bp-activity', text: 'Do you get little regular physical activity?', kind: 'Known risk factor' },
        { id: 'bp-smoking-alcohol', text: 'Do you smoke or drink alcohol regularly?', kind: 'Known risk factor' },
        { id: 'bp-age', text: 'Are you over 65 years old?', kind: 'Known risk factor' }
      ]
    },
    {
      id: 'thyroid',
      title: 'Thyroid disorders',
      summary: 'Symptoms that may occur with underactive or overactive thyroid',
      description: 'An underactive and an overactive thyroid can cause different symptoms. Other causes are possible; blood tests and clinical assessment are needed.',
      icon: 'bi-activity',
      sourceUrl: 'https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/symptoms/',
      nextSteps: 'Discuss persistent or concerning symptoms with a healthcare professional. Clinical assessment and blood tests are needed to check thyroid function.',
      questions: [
        { id: 'thyroid-cold-constipation-tired', text: 'Do you feel unusually cold, constipated, or tired?', kind: 'Symptoms' },
        { id: 'thyroid-hot-sweaty-palpitations', text: 'Do you feel unusually hot, sweaty, shaky, or have palpitations?', kind: 'Symptoms' },
        { id: 'thyroid-weight-change', text: 'Has your weight changed without a change in diet or activity?', kind: 'Symptoms' },
        { id: 'thyroid-neck-swelling', text: 'Have you noticed new swelling at the front of your neck?', kind: 'Symptoms' },
        { id: 'thyroid-tired', text: 'Do you feel tired all the time?', kind: 'Symptoms' },
        { id: 'thyroid-low-mood', text: 'Have you been feeling low or depressed?', kind: 'Symptoms' },
        { id: 'thyroid-dry-skin-hair', text: 'Is your skin or hair becoming dry?', kind: 'Symptoms' },
        { id: 'thyroid-muscle-aches', text: 'Do you have muscle aches or weakness?', kind: 'Symptoms' },
        { id: 'thyroid-constipation', text: 'Have you developed constipation?', kind: 'Symptoms' }
      ]
    },
    {
      id: 'osteoporosis',
      title: 'Osteoporosis',
      summary: 'Bone health and fracture history',
      description: 'Osteoporosis may have no symptoms until a bone breaks. A clinician may recommend bone density testing.',
      icon: 'bi-person-walking',
      sourceUrl: 'https://www.nhs.uk/conditions/osteoporosis/',
      nextSteps: 'A healthcare professional can review your fracture history and bone-health risk factors and advise whether bone density testing or other assessment is appropriate.',
      questions: [
        { id: 'bone-fracture', text: 'Have you broken a bone after a minor fall or low-impact injury?', kind: 'Symptoms' },
        { id: 'bone-height-posture-back-pain', text: 'Have you lost height, developed a stoop, or had new back pain?', kind: 'Symptoms' },
        { id: 'bone-steroids', text: 'Do you take steroid medicine over a long period?', kind: 'Known risk factor' },
        { id: 'bone-menopause-parent-fracture', text: 'Are you postmenopausal, or has a parent had a hip fracture?', kind: 'Known risk factor' },
        { id: 'bone-early-menopause-ovaries', text: 'Did your periods stop before age 45, or have your ovaries been removed?', kind: 'Known risk factor' },
        { id: 'bone-low-weight', text: 'Is your body weight low for your height?', kind: 'Known risk factor' },
        { id: 'bone-smoking-alcohol', text: 'Do you smoke or drink alcohol regularly?', kind: 'Known risk factor' },
        { id: 'bone-rheumatoid-arthritis', text: 'Do you have rheumatoid arthritis?', kind: 'Known risk factor' }
      ]
    },
    {
      id: 'fatty-liver',
      title: 'Fatty liver',
      summary: 'Liver health and metabolic factors',
      description: 'Fatty liver often has no symptoms. Tiredness or abdominal discomfort alone cannot identify it.',
      icon: 'bi-heart-pulse',
      sourceUrl: 'https://www.nhs.uk/conditions/non-alcoholic-fatty-liver-disease/',
      nextSteps: 'If you are concerned, discuss your symptoms, health history, and any previous test results with a healthcare professional. Symptoms alone cannot identify fatty liver.',
      questions: [
        { id: 'liver-upper-right-discomfort-fatigue', text: 'Do you have upper-right abdominal discomfort or persistent tiredness?', kind: 'Symptoms' },
        { id: 'liver-metabolic-risk', text: 'Do you have diabetes, high cholesterol, or excess body weight?', kind: 'Known risk factor' },
        { id: 'liver-tests-scans', text: 'Have previous blood tests or scans suggested a liver problem?', kind: 'Known risk factor' },
        { id: 'liver-alcohol', text: 'Do you drink alcohol regularly?', kind: 'Known risk factor' },
        { id: 'liver-unexplained-fatigue', text: 'Do you feel tired without a clear reason?', kind: 'Symptoms' },
        { id: 'liver-jaundice', text: 'Are your eyes or skin turning yellow?', kind: 'Symptoms' },
        { id: 'liver-swelling', text: 'Is your belly or are your legs swelling?', kind: 'Symptoms' },
        { id: 'liver-itchy-skin', text: 'Have you had itchy skin for a long time?', kind: 'Symptoms' }
      ]
    }
  ];

  activeTab: CheckerTab = 'checklists';
  selectedCondition: ChecklistCondition | null = null;
  emergencyAnswer: ChecklistAnswer | null = null;
  answers: Record<string, ChecklistAnswer | null> = {};
  showGuidance = false;

  searchQuery = '';
  suggestions: string[] = [];
  isSearching = false;
  isAnalyzing = false;
  showResults = false;
  analysisError = '';
  suggestionError = '';
  voiceError = '';
  prescriptionError = '';
  prescriptionName = '';
  prescriptionPreviewUrl: string | null = null;
  isRecording = false;

  analysisResult: SymptomAnalysisModel = {
    urgency: '',
    urgencyText: '',
    tests: [],
    specialists: ''
  };

  private suggestionRequest?: Subscription;
  private speechRecognition: BrowserSpeechRecognition | null = null;

  constructor(
    private http: HttpClient,
    private companyInfoService: CompanyInfoService
  ) {}

  get answeredCount(): number {
    return Object.values(this.answers).filter((answer) => answer !== null).length;
  }

  get allQuestionsAnswered(): boolean {
    return !!this.selectedCondition &&
      this.answeredCount === this.selectedCondition.questions.length;
  }

  get answerCounts(): Record<ChecklistAnswer, number> {
    const counts: Record<ChecklistAnswer, number> = { yes: 0, no: 0, 'not-sure': 0 };
    Object.values(this.answers).forEach((answer) => {
      if (answer) counts[answer] += 1;
    });
    return counts;
  }

  get symptomQuestionTotal(): number {
    return this.countQuestionsByKind('Symptoms');
  }

  get riskFactorQuestionTotal(): number {
    return this.countQuestionsByKind('Known risk factor');
  }

  get symptomQuestionAnswered(): number {
    return this.countAnswersByKind('Symptoms');
  }

  get riskFactorQuestionAnswered(): number {
    return this.countAnswersByKind('Known risk factor');
  }

  get symptomAnswerCounts(): Record<ChecklistAnswer, number> {
    return this.countAnswersByKind('Symptoms', true);
  }

  get riskFactorAnswerCounts(): Record<ChecklistAnswer, number> {
    return this.countAnswersByKind('Known risk factor', true);
  }

  get reportedQuestions(): ChecklistQuestion[] {
    if (!this.selectedCondition) return [];
    return this.selectedCondition.questions.filter((question) => this.answers[question.id] === 'yes');
  }

  get hasUncertainAnswers(): boolean {
    return this.answerCounts['not-sure'] > 0;
  }

  get answerChartBackground(): string {
    const total = this.answeredCount;
    if (!total) return 'conic-gradient(#f1896a 0 100%)';
    const yesEnd = this.getAnswerPercentage(this.answerCounts['yes'], total);
    const noEnd = yesEnd + this.getAnswerPercentage(this.answerCounts['no'], total);
    return `conic-gradient(#f1896a 0 ${yesEnd}%, #08b8e8 ${yesEnd}% ${noEnd}%, #a9bacb ${noEnd}% 100%)`;
  }

  get voiceSupported(): boolean {
    return typeof window !== 'undefined' && !!this.getSpeechRecognitionConstructor();
  }

  setActiveTab(tab: CheckerTab): void {
    this.activeTab = tab;
  }

  onTabKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.setActiveTab(this.activeTab === 'checklists' ? 'ai' : 'checklists');
    const activeTabButton = (event.currentTarget as HTMLElement)
      .querySelector<HTMLButtonElement>(`[data-tab="${this.activeTab}"]`);
    activeTabButton?.focus();
  }

  selectCondition(condition: ChecklistCondition): void {
    this.selectedCondition = condition;
    this.answers = {};
    this.showGuidance = false;
  }

  changeCondition(): void {
    this.selectedCondition = null;
    this.answers = {};
    this.showGuidance = false;
  }

  onAnswerChanged(): void {
    this.showGuidance = false;
  }

  restartChecklist(): void {
    this.answers = {};
    this.showGuidance = false;
  }

  getAnswerPercentage(count: number, total: number): number {
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  fetchSuggestions(): void {
    this.showResults = false;
    this.analysisError = '';
    this.suggestionError = '';
    this.suggestionRequest?.unsubscribe();

    const query = this.searchQuery.trim();
    if (query.length < 2) {
      this.suggestions = [];
      this.isSearching = false;
      return;
    }

    this.isSearching = true;
    const url = `https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=${encodeURIComponent(query)}&df=primary_name&maxList=5`;
    this.suggestionRequest = this.http.get<unknown>(url).subscribe({
      next: (response) => {
        if (Array.isArray(response) && Array.isArray(response[3])) {
          this.suggestions = response[3].flatMap((row: unknown) =>
            Array.isArray(row) && typeof row[0] === 'string' ? [row[0]] : []
          );
        } else {
          this.suggestions = [];
        }
        this.isSearching = false;
      },
      error: () => {
        this.isSearching = false;
        this.suggestions = [];
        this.suggestionError = 'Symptom suggestions are unavailable right now. You can still enter your symptoms and continue.';
      }
    });
  }

  selectSuggestion(suggestion: string): void {
    this.searchQuery = suggestion;
    this.suggestions = [];
    this.suggestionError = '';
  }

  analyzeSymptoms(): void {
    const symptoms = this.searchQuery.trim();
    if (!symptoms || this.isAnalyzing) return;

    this.isAnalyzing = true;
    this.suggestions = [];
    this.showResults = false;
    this.analysisError = '';

    this.companyInfoService.checkSymptoms({ symptoms }).subscribe({
      next: (response: unknown) => {
        this.isAnalyzing = false;
        if (isRecord(response) && isSymptomAnalysis(response['data'])) {
          this.analysisResult = response['data'];
          this.showResults = true;
        } else {
          this.analysisError = 'The symptom checker returned an unexpected response. Please try again or consult a healthcare professional.';
        }
      },
      error: (error: unknown) => {
        this.isAnalyzing = false;
        this.analysisError = 'We could not analyze your symptoms right now. Please try again later or consult a healthcare professional.';
        console.error('Symptom analysis error', error);
      }
    });
  }

  startVoiceInput(): void {
    const SpeechRecognition = this.getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      this.voiceError = 'Voice recording is not supported in this browser. You can type your symptoms instead.';
      return;
    }

    this.voiceError = '';
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcripts: string[] = [];
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) transcripts.push(result[0].transcript.trim());
      }
      if (transcripts.length) {
        this.searchQuery = [this.searchQuery.trim(), transcripts.join(' ')].filter(Boolean).join(' ');
        this.fetchSuggestions();
      }
    };
    recognition.onerror = () => {
      this.isRecording = false;
      this.voiceError = 'Voice recording could not be completed. Please type your symptoms instead.';
    };
    recognition.onend = () => {
      this.isRecording = false;
      this.speechRecognition = null;
    };

    this.speechRecognition = recognition;
    this.isRecording = true;
    try {
      recognition.start();
    } catch {
      this.isRecording = false;
      this.speechRecognition = null;
      this.voiceError = 'Voice recording could not be started. Please type your symptoms instead.';
    }
  }

  stopVoiceInput(): void {
    this.speechRecognition?.stop();
    this.isRecording = false;
  }

  onPrescriptionSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.prescriptionError = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.prescriptionError = 'Choose an image file for the prescription photo.';
      input.value = '';
      return;
    }

    this.clearPrescription();
    this.prescriptionName = file.name;
    this.prescriptionPreviewUrl = URL.createObjectURL(file);
    input.value = '';
  }

  clearPrescription(): void {
    if (this.prescriptionPreviewUrl) URL.revokeObjectURL(this.prescriptionPreviewUrl);
    this.prescriptionPreviewUrl = null;
    this.prescriptionName = '';
  }

  ngOnDestroy(): void {
    this.suggestionRequest?.unsubscribe();
    this.speechRecognition?.stop();
    this.clearPrescription();
  }

  private getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | undefined {
    if (typeof window === 'undefined') return undefined;
    const speechWindow = window as Window & {
      SpeechRecognition?: BrowserSpeechRecognitionConstructor;
      webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
    };
    return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  }

  private countQuestionsByKind(kind: ChecklistQuestionKind): number {
    const questions = this.selectedCondition?.questions.filter((question) => question.kind === kind) ?? [];
    return questions.length;
  }

  private countAnswersByKind(kind: ChecklistQuestionKind): number;
  private countAnswersByKind(kind: ChecklistQuestionKind, includeAnswerCounts: true): Record<ChecklistAnswer, number>;
  private countAnswersByKind(
    kind: ChecklistQuestionKind,
    includeAnswerCounts = false
  ): number | Record<ChecklistAnswer, number> {
    const questions = this.selectedCondition?.questions.filter((question) => question.kind === kind) ?? [];
    if (!includeAnswerCounts) return questions.filter((question) => this.answers[question.id] !== null).length;
    const counts: Record<ChecklistAnswer, number> = { yes: 0, no: 0, 'not-sure': 0 };
    questions.forEach((question) => {
      const answer = this.answers[question.id];
      if (answer) counts[answer] += 1;
    });
    return counts;
  }
}
