
export enum Role {
  STUDENT = 'student',
  PRESIDENT = 'president',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  link?: string;
}

export interface Profile {
  userId: string;
  skills: string[];
  interests: string[];
  pastProjects: Project[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  club: string;
  registrationLink: string;
  totalSeats: number;
  seatsFilled: number;
  postedBy: string; // President's user ID
  lft: string[]; // List of user IDs looking for team
}

export enum RequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export interface TeamRequest {
  id: string;
  eventId: string;
  fromUserId: string;
  toUserId: string;
  status: RequestStatus;
}

export interface TeammateRecommendation {
  name: string;
  compatibilityScore: number;
  reasoning: string;
  userId: string;
}
