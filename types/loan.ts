// Defines the types used throughout the equiment loans application

export interface Equipment {
    id: number;
    name: string;
    description: string | null;
}

export type LoanStatus = 
    | 'Pending'
    | 'Approved'
    | 'Denied'
    | 'Picked Up'
    | 'Returned';

export interface LoanRequest{
    id: number;
    equipment_id: number;
    request_date: string;
    requestedBy: string;
    department: string;
    purpose: string;
    neededFrom: string;
    neededUntil: string;
    status: LoanStatus;
    trackingNumber: string;
    pickedUpAt: string | null;
    returnedAt: string | null;
    denialReason: string | null;
    notes: string | null;
}

// Information entered by the requester
export interface LoanRequestInput {
    equipment_id: number;
    requestedBy: string;
    department: string;
    purpose: string;
    neededFrom: string;
    neededUntil: string;
}

// Loan request with the associated equipment name
export interface LoanRequestDetails extends LoanRequest {
    equipmentName: string;
}

// Result returned after reviewing a request
export interface ReviewResult {
    success: boolean;
    errors: string[];
}