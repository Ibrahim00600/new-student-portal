// ============================================
// Hostel Portal Types
// ============================================

export interface Hostel {
  id: string;
  name: string;
  manager: string;
  managerPhone: string;
  gender: 'Male' | 'Female';
  totalBeds: number;
  availableBeds: number;
  facilities: string[];
  image?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  beds: Bed[];
  roomType?: string;
}

export interface Bed {
  id: string;
  bedNumber: string;
  status: 'Available' | 'Reserved' | 'Occupied';
  price: number;
  roomId: string;
}

export interface HostelReservationDetails {
  id: number;
  studentId: string;
  hostelId: string;
  hostelName: string;
  roomId: string;
  roomNumber: string;
  bedId: string;
  bedNumber: string;
  floor: number;
  manager: string;
  managerPhone: string;
  reservationDate: string | Date;
  status: 'Active' | 'Cancelled';
  session: string;
  semester: number;
  roommates?: StudentRoommate[];
}

export interface StudentRoommate {
  studentId: string;
  name: string;
  level: number;
  course: string;
}

export interface BedSelectionDetails {
  bed: Bed;
  room: Room;
  hostel: Hostel;
}

export interface HostelReservationPayload {
  hostelId: string;
  roomId: string;
  bedId: string;
  session: string;
  semester: number;
}

// ============================================
// Internship Portal Types
// ============================================

export interface InternshipApplication {
  id: number;
  studentId: string;
  companyName: string;
  companyAddress: string;
  companyState: string;
  companyPhone: string;
  companyEmail: string;
  industrySector: string;
  position: string;
  startDate: string | Date;
  duration: number; // in months
  status: 'Applied' | 'Under Review' | 'Approved' | 'Rejected';
  applicationDate: string | Date;
  approvalDate?: string | Date;
  supervisorName?: string;
  supervisorPhone?: string;
  supervisorEmail?: string;
  acceptanceDocPath?: string;
  internshipLetterPath?: string;
  adminRemarks?: string;
}

export interface InternshipFormData {
  companyName: string;
  companyAddress: string;
  companyState: string;
  companyPhone: string;
  companyEmail: string;
  industrySector: string;
  position: string;
  startDate: Date;
  duration: number;
}

export interface InternshipLetter {
  id: number;
  studentName: string;
  studentId: string;
  course: string;
  level: number;
  companyName: string;
  companyAddress: string;
  position: string;
  startDate: string;
  duration: number;
  issueDate: string;
  referenceNumber: string;
}

export interface AcceptanceUploadData {
  supervisorName: string;
  supervisorPhone: string;
  supervisorEmail: string;
  acceptanceDocument: File;
}

// ============================================
// Service Desk Portal Types
// ============================================

export interface ServiceTicket {
  id: number;
  ticketNumber: string;
  studentId: string;
  title: string;
  complaintType: string;
  category: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  attachments?: string[];
  contactPreference: 'Email' | 'Phone' | 'Portal';
  createdAt: string | Date;
  updatedAt: string | Date;
  resolvedAt?: string | Date;
  adminResponse?: string;
  responses?: TicketResponse[];
}

export interface TicketResponse {
  id: number;
  ticketId: number;
  responderId: string;
  responderName: string;
  responderType: 'Student' | 'Admin' | 'Staff';
  message: string;
  attachments?: string[];
  createdAt: string | Date;
}

export interface TicketFormData {
  complaintType: string;
  category: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  attachments?: File[];
  contactPreference: 'Email' | 'Phone' | 'Portal';
}

export interface TicketType {
  type: string;
  categories: string[];
  description?: string;
}

export interface TicketFilters {
  status?: 'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority?: 'All' | 'Low' | 'Medium' | 'High' | 'Urgent';
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface TicketReplyData {
  ticketId: number;
  message: string;
  attachments?: File[];
}

// ============================================
// Common Portal Types
// ============================================

export interface ClearanceStatus {
  isCleared: boolean;
  outstandingAmount?: number;
  clearedDate?: string;
  remarks?: string;
}

export interface PortalNotification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  link?: string;
  isRead: boolean;
  createdAt: string | Date;
}

export interface FileUploadResult {
  path: string;
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}
