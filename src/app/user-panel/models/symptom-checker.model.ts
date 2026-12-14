export interface TestRecommendationModel {
    name: string,
    priority: string,
    priorityClass: string,
    category: string,
    desc: string,
    icon: string
}

export interface SymptomAnalysisModel {
    urgency: string,
    urgencyText: string,
    tests: TestRecommendationModel[],
    specialists: string
}

export interface SymptomCheckRequestModel {
    symptoms: string,
    age?: number,
    gender?: string,
    duration?: string,
    additionalInfo?: string
}