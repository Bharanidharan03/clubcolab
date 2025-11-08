import React from 'react';
import { User, Role, Profile, Event, TeamRequest, RequestStatus } from './types';

export const USERS: User[] = [
  { id: 'u1', name: 'R. Bharanidharan', email: 'bharanidharan.r@vit.ac.in', role: Role.STUDENT },
  { id: 'u2', name: 'Priya Sharma', email: 'priya.sharma@vit.ac.in', role: Role.STUDENT },
  { id: 'u3', name: 'Amit Kumar', email: 'amit.kumar@vit.ac.in', role: Role.STUDENT },
  { id: 'u4', name: 'Sneha Reddy', email: 'sneha.reddy@vit.ac.in', role: Role.STUDENT },
  { id: 'u5', name: 'Rajesh Singh', email: 'rajesh.singh@vit.ac.in', role: Role.PRESIDENT },
];

export const PROFILES: Profile[] = [
  {
    userId: 'u1',
    skills: ['Python', 'Data Analysis', 'Public Speaking', 'React'],
    interests: ['Social Causes', 'Technology', 'Entrepreneurship'],
    pastProjects: [
      { id: 'p1', title: 'Green Campus Initiative', description: 'Developed a system to track and reduce waste on campus.' },
      { id: 'p2', title: 'Literacy Drive App', description: 'A mobile app to connect volunteers with underprivileged children.' },
    ],
  },
  {
    userId: 'u2',
    skills: ['Content Writing', 'Marketing', 'Event Management', 'Canva'],
    interests: ['Arts', 'Social Media', 'Community Service'],
    pastProjects: [
      { id: 'p3', title: 'Annual Cultural Fest', description: 'Led the marketing team for the university\'s largest cultural event.' },
    ],
  },
  {
    userId: 'u3',
    skills: ['JavaScript', 'Node.js', 'MongoDB', 'UI/UX Design'],
    interests: ['Technology', 'Web Development', 'Startups'],
    pastProjects: [
      { id: 'p4', title: 'Hackathon Winner Project', description: 'Built a real-time collaboration tool that won first place.' },
    ],
  },
  {
    userId: 'u4',
    skills: ['Graphic Design', 'Video Editing', 'Photography', 'Adobe Suite'],
    interests: ['Arts', 'Filmmaking', 'Storytelling'],
    pastProjects: [],
  },
  {
    userId: 'u5',
    skills: ['Leadership', 'Project Management', 'Finance'],
    interests: ['Social Entrepreneurship', 'Management'],
    pastProjects: [],
  }
];

export const EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Social Innovation Hackathon',
    club: 'Social Entrepreneurship Club',
    description: 'A 24-hour hackathon to build solutions for pressing social problems. We are looking for coders, designers, and business minds.',
    registrationLink: 'https://forms.gle/vit-official-link-1',
    totalSeats: 100,
    seatsFilled: 45,
    postedBy: 'u5',
    lft: ['u1', 'u3', 'u4'] // Bharani, Amit, and Sneha are looking for a team
  },
  {
    id: 'e2',
    title: 'Content Creators Workshop',
    club: 'Media and Arts Club',
    description: 'Learn the art of creating engaging content for social media. This workshop covers writing, design, and video production.',
    registrationLink: 'https://forms.gle/vit-official-link-2',
    totalSeats: 50,
    seatsFilled: 10,
    postedBy: 'u5',
    lft: ['u2', 'u4'] // Priya and Sneha are looking
  },
];

export const TEAM_REQUESTS: TeamRequest[] = [
    { id: 'tr1', eventId: 'e1', fromUserId: 'u1', toUserId: 'u2', status: RequestStatus.PENDING },
];

export const SKILL_OPTIONS = [
    'Python', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Data Analysis', 'UI/UX Design', 'Graphic Design',
    'Content Writing', 'Marketing', 'Event Management', 'Public Speaking', 'Video Editing', 'Photography', 'Canva', 'Adobe Suite'
];

export const INTEREST_OPTIONS = [
    'Technology', 'Social Causes', 'Arts', 'Entrepreneurship', 'Web Development', 'Social Media',
    'Community Service', 'Filmmaking', 'Startups', 'Storytelling'
];

// Fix: Changed icons from JSX to React.createElement to be valid in a .ts file.
export const ICONS: { [key: string]: React.ReactNode } = {
    users: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-5 w-5 mr-2", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { d: "M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" })),
    calendar: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-5 w-5 mr-2", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { fillRule: "evenodd", d: "M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z", clipRule: "evenodd" })),
    arrowRight: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-4 w-4 ml-2", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { fillRule: "evenodd", d: "M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z", clipRule: "evenodd" })),
    profile: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-6 w-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" })),
    dashboard: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-6 w-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" })),
    logout: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-6 w-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" })),
    plus: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-5 w-5", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { fillRule: "evenodd", d: "M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z", clipRule: "evenodd" })),
    check: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-5 w-5", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { fillRule: "evenodd", d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z", clipRule: "evenodd" })),
    x: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-5 w-5", viewBox: "0 0 20 20", fill: "currentColor" }, React.createElement('path', { fillRule: "evenodd", d: "M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z", clipRule: "evenodd" })),
    edit: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-4 w-4", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" })),
    trash: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-4 w-4", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" })),
    bell: React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", className: "h-6 w-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 }, React.createElement('path', { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" })),
};