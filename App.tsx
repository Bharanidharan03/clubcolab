import React, { useState, useEffect, useCallback } from 'react';
import { User, Role, Profile, Event, Project, TeamRequest, RequestStatus, TeammateRecommendation } from './types';
import { USERS, PROFILES, EVENTS, TEAM_REQUESTS, SKILL_OPTIONS, INTEREST_OPTIONS, ICONS } from './constants';
import { Button, Card, SkillTag, Spinner, Modal } from './components/common';
import { getTeammateRecommendations } from './services/geminiService';

// --- Helper Functions ---
const getUserProfile = (userId: string, profiles: Profile[]): Profile | undefined => profiles.find(p => p.userId === userId);
const getUserById = (userId:string, users: User[]): User | undefined => users.find(u => u.id === userId);
const getEventById = (eventId: string, events: Event[]): Event | undefined => events.find(e => e.id === eventId);

// --- App Structure & Components ---
type Page = 'login' | 'dashboard' | 'profile' | 'eventDetail';

// -- Header Component --
interface HeaderProps {
    currentUser: User;
    teamRequests: TeamRequest[];
    onNavigate: (page: Page) => void;
    onLogout: () => void;
}
const Header: React.FC<HeaderProps> = ({ currentUser, teamRequests, onNavigate, onLogout }) => {
    const pendingRequestCount = teamRequests.filter(r => r.toUserId === currentUser.id && r.status === RequestStatus.PENDING).length;

    return (
        <header className="bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40 w-full border-b border-gray-700">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <span className="text-2xl font-bold text-white">VitClub<span className="text-brand-primary">+</span></span>
                    </div>
                    <nav className="flex items-center space-x-4">
                        <button onClick={() => onNavigate('dashboard')} className="flex items-center text-gray-300 hover:text-white transition">
                           {ICONS.dashboard} <span className="hidden sm:inline ml-2">Dashboard</span>
                        </button>
                        <button onClick={() => onNavigate('profile')} className="flex items-center text-gray-300 hover:text-white transition">
                           {ICONS.profile} <span className="hidden sm:inline ml-2">Profile</span>
                        </button>
                        <button className="relative flex items-center text-gray-300 hover:text-white transition" onClick={() => onNavigate('dashboard')}>
                           {ICONS.bell}
                           {pendingRequestCount > 0 && (
                               <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">{pendingRequestCount}</span>
                           )}
                        </button>
                        <button onClick={onLogout} className="flex items-center text-gray-300 hover:text-white transition">
                           {ICONS.logout} <span className="hidden sm:inline ml-2">Logout</span>
                        </button>
                        <div className="pl-2 border-l border-gray-700">
                            <span className="text-sm font-medium text-gray-300">{currentUser.name}</span>
                        </div>
                    </nav>
                </div>
            </div>
        </header>
    );
};

// -- Login Page Component --
interface LoginPageProps {
    onLogin: (user: User) => void;
}
const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-brand-dark">
            <Card className="max-w-md w-full text-center animate-slide-in-up">
                <h1 className="text-4xl font-bold text-white mb-2">Welcome to VitClub<span className="text-brand-primary">+</span></h1>
                <p className="text-gray-400 mb-8">The AI-Powered Collaboration Hub for VIT Clubs</p>
                <div className="space-y-4">
                    <Button onClick={() => onLogin(USERS.find(u => u.id === 'u2') as User)} className="w-full">
                        Login as Student (Priya Sharma)
                    </Button>
                     <Button onClick={() => onLogin(USERS.find(u => u.id === 'u1') as User)} variant="secondary" className="w-full">
                        Login as Student (R. Bharanidharan)
                    </Button>
                    <Button onClick={() => onLogin(USERS.find(u => u.role === Role.PRESIDENT) as User)} variant="secondary" className="w-full">
                        Login as Club President
                    </Button>
                </div>
                <p className="text-xs text-gray-500 mt-8">Presented by R.Bharanidharan - Social Entrepreneurship Club</p>
            </Card>
        </div>
    );
};

// -- Team Requests Component --
interface TeamRequestsCardProps {
    currentUser: User;
    requests: TeamRequest[];
    users: User[];
    events: Event[];
    onAccept: (requestId: string) => void;
    onReject: (requestId: string) => void;
}
const TeamRequestsCard: React.FC<TeamRequestsCardProps> = ({ currentUser, requests, users, events, onAccept, onReject }) => {
    const incoming = requests.filter(r => r.toUserId === currentUser.id);
    const outgoing = requests.filter(r => r.fromUserId === currentUser.id);

    const statusStyles: { [key in RequestStatus]: string } = {
        [RequestStatus.PENDING]: 'text-yellow-400',
        [RequestStatus.ACCEPTED]: 'text-green-400',
        [RequestStatus.REJECTED]: 'text-red-400',
    };

    if (incoming.length === 0 && outgoing.length === 0) return null;

    return (
        <Card className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">My Team Requests</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-2">Incoming ({incoming.length})</h3>
                    <div className="space-y-3">
                        {incoming.length > 0 ? incoming.map(req => {
                            const fromUser = getUserById(req.fromUserId, users);
                            const event = getEventById(req.eventId, events);
                            return (
                                <div key={req.id} className="p-3 bg-gray-900 rounded-lg">
                                    <p><span className="font-bold">{fromUser?.name}</span> wants to team up for <span className="font-semibold">{event?.title}</span>.</p>
                                    {req.status === RequestStatus.PENDING ? (
                                        <div className="flex space-x-2 mt-2">
                                            <Button onClick={() => onAccept(req.id)} variant="secondary" className="px-2 py-1 text-sm">{ICONS.check} Accept</Button>
                                            <Button onClick={() => onReject(req.id)} variant="danger" className="px-2 py-1 text-sm">{ICONS.x} Reject</Button>
                                        </div>
                                    ) : <p className={`text-sm font-bold mt-1 ${statusStyles[req.status]}`}>Status: {req.status.toUpperCase()}</p>}
                                </div>
                            );
                        }) : <p className="text-gray-500">No incoming requests.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold border-b border-gray-700 pb-2 mb-2">Outgoing ({outgoing.length})</h3>
                    <div className="space-y-3">
                         {outgoing.length > 0 ? outgoing.map(req => {
                            const toUser = getUserById(req.toUserId, users);
                            const event = getEventById(req.eventId, events);
                            return (
                                <div key={req.id} className="p-3 bg-gray-900 rounded-lg">
                                     <p>Request to <span className="font-bold">{toUser?.name}</span> for <span className="font-semibold">{event?.title}</span></p>
                                     <p className={`text-sm font-bold mt-1 ${statusStyles[req.status]}`}>Status: {req.status.toUpperCase()}</p>
                                </div>
                            )
                         }) : <p className="text-gray-500">No outgoing requests.</p>}
                    </div>
                </div>
            </div>
        </Card>
    );
};


// -- Dashboard Page Component --
interface DashboardPageProps {
    currentUser: User;
    events: Event[];
    users: User[];
    teamRequests: TeamRequest[];
    onSelectEvent: (eventId: string) => void;
    onCreateEvent: (event: Event) => void;
    onAcceptRequest: (requestId: string) => void;
    onRejectRequest: (requestId: string) => void;
}
const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, events, users, teamRequests, onSelectEvent, onCreateEvent, onAcceptRequest, onRejectRequest }) => {
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    
    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventDesc, setNewEventDesc] = useState('');
    const [newEventSeats, setNewEventSeats] = useState(50);
    const [newEventLink, setNewEventLink] = useState('');

    const handleCreateEvent = () => {
        if (!newEventTitle || !newEventDesc || !newEventLink) {
            alert("Please fill all fields.");
            return;
        }
        const newEvent: Event = {
            id: `e${Date.now()}`,
            title: newEventTitle,
            club: 'Social Entrepreneurship Club', // Assuming president's club
            description: newEventDesc,
            registrationLink: newEventLink,
            totalSeats: newEventSeats,
            seatsFilled: 0,
            postedBy: currentUser.id,
            lft: [],
        };
        onCreateEvent(newEvent);
        setCreateModalOpen(false);
        // Reset form
        setNewEventTitle('');
        setNewEventDesc('');
        setNewEventSeats(50);
        setNewEventLink('');
    };
    
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {currentUser.role === Role.STUDENT && 
                <TeamRequestsCard 
                    currentUser={currentUser}
                    requests={teamRequests}
                    users={users}
                    events={events}
                    onAccept={onAcceptRequest}
                    onReject={onRejectRequest}
                />
            }

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-white">Events Dashboard</h1>
                {currentUser.role === Role.PRESIDENT && (
                    <Button onClick={() => setCreateModalOpen(true)}>
                        {ICONS.plus}
                        <span className="ml-2">Create Event</span>
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map(event => (
                    <Card key={event.id} className="hover:border-brand-primary transition-all duration-300 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start">
                                 <h2 className="text-xl font-bold text-white mb-2">{event.title}</h2>
                                 <span className="text-xs font-semibold bg-brand-accent/20 text-brand-accent px-2 py-1 rounded-full">{event.club}</span>
                            </div>
                            <p className="text-gray-400 mb-4 text-sm line-clamp-3">{event.description}</p>
                        </div>
                        <div>
                            <div className="flex items-center text-sm text-gray-400 mb-4">
                                {ICONS.users}
                                <span>{event.seatsFilled} / {event.totalSeats} seats filled</span>
                            </div>
                            <Button onClick={() => onSelectEvent(event.id)} className="w-full">
                                View Details {ICONS.arrowRight}
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Create New Event">
                <div className="space-y-4">
                    <input type="text" placeholder="Event Title" value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    <textarea placeholder="Event Description" value={newEventDesc} onChange={e => setNewEventDesc(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" rows={4}></textarea>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Total Seats</label>
                        <input type="number" value={newEventSeats} onChange={e => setNewEventSeats(parseInt(e.target.value, 10))} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <input type="text" placeholder="Official Registration Link" value={newEventLink} onChange={e => setNewEventLink(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    <div className="flex justify-end space-x-2">
                        <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateEvent}>Create Event</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};


// -- Event Detail Page Component --
interface EventDetailPageProps {
    eventId: string;
    currentUser: User;
    onBack: () => void;
    users: User[];
    profiles: Profile[];
    events: Event[];
    teamRequests: TeamRequest[];
    onSendRequest: (fromUserId: string, toUserId: string, eventId: string) => void;
}
const EventDetailPage: React.FC<EventDetailPageProps> = ({ eventId, currentUser, onBack, users, profiles, events, teamRequests, onSendRequest }) => {
    const event = events.find(e => e.id === eventId);
    const currentUserProfile = getUserProfile(currentUser.id, profiles);

    const [recommendations, setRecommendations] = useState<TeammateRecommendation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFindTeammates = async () => {
        if (!event || !currentUserProfile) return;
        setIsLoading(true);
        setError(null);
        try {
            const potentialTeammates = event.lft
                .filter(userId => userId !== currentUser.id)
                .map(userId => ({
                    user: getUserById(userId, users)!,
                    profile: getUserProfile(userId, profiles)!
                }))
                .filter(p => p.user && p.profile);

            if (potentialTeammates.length === 0) {
                 setRecommendations([]);
                 setError("No other students are currently looking for a team for this event.");
                 return;
            }

            const recs = await getTeammateRecommendations(currentUser, currentUserProfile, event, potentialTeammates);
            setRecommendations(recs);
        } catch (err) {
            setError("Failed to get recommendations. Please try again later.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!event) return <div className="text-center py-10">Event not found.</div>;

    const seatsLeft = event.totalSeats - event.seatsFilled;
    const lftUsers = event.lft.map(id => ({user: getUserById(id, users)!, profile: getUserProfile(id, profiles)! })).filter(u => u.user && u.profile);

    const hasSentRequest = (toUserId: string) => {
        return teamRequests.some(r => r.fromUserId === currentUser.id && r.toUserId === toUserId && r.eventId === event.id);
    }
    
    const acceptedTeamRequest = teamRequests.find(r => 
        r.eventId === event.id && 
        r.status === RequestStatus.ACCEPTED && 
        (r.fromUserId === currentUser.id || r.toUserId === currentUser.id)
    );

    const teammateId = acceptedTeamRequest ? (acceptedTeamRequest.fromUserId === currentUser.id ? acceptedTeamRequest.toUserId : acceptedTeamRequest.fromUserId) : null;
    const teammate = teammateId ? getUserById(teammateId, users) : null;

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-in-up">
            <Button onClick={onBack} variant="secondary" className="mb-6">
                &larr; Back to Dashboard
            </Button>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card>
                        <h1 className="text-3xl font-bold text-white mb-2">{event.title}</h1>
                        <p className="text-brand-accent mb-4">{event.club}</p>
                        <p className="text-gray-300 mb-6">{event.description}</p>
                        <div className="flex items-center justify-between border-t border-gray-700 pt-4">
                            <div>
                                <p className="text-lg font-semibold text-white">{seatsLeft}</p>
                                <p className="text-sm text-gray-400">Seats Left</p>
                            </div>
                             <a href={event.registrationLink} target="_blank" rel="noopener noreferrer">
                                 <Button>Register on Official Site {ICONS.arrowRight}</Button>
                             </a>
                        </div>
                    </Card>

                    {teammate ? (
                        <Card className="mt-8 text-center">
                            <h2 className="text-2xl font-bold text-white mb-4">You're on a Team!</h2>
                            <p className="text-gray-300">You have successfully teamed up with <span className="font-bold">{teammate.name}</span>.</p>
                             <p className="text-gray-400 text-sm">Contact: <a href={`mailto:${teammate.email}`} className="text-brand-secondary hover:underline">{teammate.email}</a></p>
                        </Card>
                    ) : (
                        <div className="mt-8">
                            <h2 className="text-2xl font-bold text-white mb-4">Find Your Team</h2>
                            <Card>
                                <div className="flex flex-col sm:flex-row items-center justify-between">
                                    <p className="text-gray-300 mb-4 sm:mb-0">Use our AI to find the most compatible teammates.</p>
                                    <Button onClick={handleFindTeammates} disabled={isLoading}>
                                        {isLoading ? <Spinner /> : 'Find Teammates with AI'}
                                    </Button>
                                </div>
                                {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
                                
                                {!isLoading && recommendations.length > 0 && (
                                    <div className="mt-6 space-y-4">
                                    <h3 className="text-lg font-semibold">Top Matches for You:</h3>
                                    {recommendations.map(rec => (
                                        <div key={rec.userId} className="p-4 bg-gray-900 rounded-lg flex justify-between items-center">
                                            <div>
                                                <p className="font-bold">{rec.name}</p>
                                                <p className="text-sm text-gray-400 italic">"{rec.reasoning}"</p>
                                                <p className="text-sm mt-1">Compatibility: <span className="font-semibold text-brand-secondary">{rec.compatibilityScore}%</span></p>
                                            </div>
                                            <Button onClick={() => onSendRequest(currentUser.id, rec.userId, event.id)} disabled={hasSentRequest(rec.userId)}>
                                                {hasSentRequest(rec.userId) ? 'Request Sent' : 'Send Request'}
                                            </Button>
                                        </div>
                                    ))}
                                    </div>
                                )}
                            </Card>
                        </div>
                    )}
                </div>

                <div>
                    <Card>
                        <h3 className="text-xl font-bold text-white mb-4">Looking for Teammates ({lftUsers.length})</h3>
                        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                            {lftUsers.map(({user, profile}) => (
                                <div key={user.id} className="p-3 bg-gray-700/50 rounded-md">
                                    <p className="font-semibold text-white">{user.name}</p>
                                    <div className="mt-2">
                                        {profile.skills.slice(0, 3).map(skill => <SkillTag key={skill}>{skill}</SkillTag>)}
                                        {profile.skills.length > 3 && <SkillTag>+{profile.skills.length - 3} more</SkillTag>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};


// -- Project Modal Component --
const ProjectModal: React.FC<{
    project: Project;
    isOpen: boolean;
    onClose: () => void;
    onSave: (project: Project) => void;
}> = ({ project, isOpen, onClose, onSave }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');

    useEffect(() => {
        setTitle(project.title);
        setDescription(project.description);
        setLink(project.link || '');
    }, [project]);

    const handleSaveClick = () => {
        onSave({ ...project, title, description, link });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={project.id ? 'Edit Project' : 'Add Project'}>
            <div className="space-y-4">
                <input type="text" placeholder="Project Title" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                <textarea placeholder="Project Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" rows={3}></textarea>
                <input type="text" placeholder="Project Link (optional)" value={link} onChange={e => setLink(e.target.value)} className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                <div className="flex justify-end space-x-2">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSaveClick}>Save Project</Button>
                </div>
            </div>
        </Modal>
    );
};

// -- Profile Page Component --
interface ProfilePageProps {
    currentUser: User;
    profiles: Profile[];
    onUpdateProfile: (updatedProfile: Profile) => void;
}
const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser, profiles, onUpdateProfile }) => {
    const userProfile = getUserProfile(currentUser.id, profiles);
    const [isEditing, setIsEditing] = useState(false);
    
    const [editedProfile, setEditedProfile] = useState<Profile | null>(userProfile ? {...userProfile} : null);
    
    const [isProjectModalOpen, setProjectModalOpen] = useState(false);
    const [currentProject, setCurrentProject] = useState<Project | null>(null);

    useEffect(() => {
        setEditedProfile(userProfile ? { ...userProfile } : null);
    }, [isEditing, userProfile]);

    const handleSave = () => {
        if (editedProfile) onUpdateProfile(editedProfile);
        setIsEditing(false);
    };
    
    const handleSkillToggle = (skill: string) => {
        if (!editedProfile) return;
        const newSkills = editedProfile.skills.includes(skill)
            ? editedProfile.skills.filter(s => s !== skill)
            : [...editedProfile.skills, skill];
        setEditedProfile({ ...editedProfile, skills: newSkills });
    };

    const handleInterestToggle = (interest: string) => {
         if (!editedProfile) return;
         const newInterests = editedProfile.interests.includes(interest)
            ? editedProfile.interests.filter(i => i !== interest)
            : [...editedProfile.interests, interest];
        setEditedProfile({ ...editedProfile, interests: newInterests });
    };

    const handleOpenProjectModal = (project: Project | null) => {
        setCurrentProject(project || { id: '', title: '', description: '', link: '' });
        setProjectModalOpen(true);
    };

    const handleSaveProject = (projectToSave: Project) => {
        if (!editedProfile) return;
        let updatedProjects;
        if (projectToSave.id) {
            updatedProjects = editedProfile.pastProjects.map(p => p.id === projectToSave.id ? projectToSave : p);
        } else {
            updatedProjects = [...editedProfile.pastProjects, { ...projectToSave, id: `p${Date.now()}` }];
        }
        setEditedProfile({ ...editedProfile, pastProjects: updatedProjects });
        setProjectModalOpen(false);
    };

    const handleDeleteProject = (projectId: string) => {
        if (!editedProfile || !window.confirm("Are you sure you want to delete this project?")) return;
        const updatedProjects = editedProfile.pastProjects.filter(p => p.id !== projectId);
        setEditedProfile({ ...editedProfile, pastProjects: updatedProjects });
    };

    if (!userProfile || !editedProfile) return <div className="text-center py-10"><Spinner /></div>;

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-slide-in-up">
            <Card>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-white">My Profile</h1>
                    {isEditing ? (
                        <div className="flex space-x-2">
                            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </div>
                    ) : (
                        <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 text-center md:text-left">
                        <div className="w-32 h-32 bg-brand-primary rounded-full mx-auto md:mx-0 mb-4 flex items-center justify-center">
                            <span className="text-5xl font-bold">{currentUser.name.charAt(0)}</span>
                        </div>
                        <h2 className="text-2xl font-bold">{currentUser.name}</h2>
                        <p className="text-gray-400">{currentUser.email}</p>
                    </div>

                    <div className="md:col-span-2 space-y-8">
                        <div>
                            <h3 className="text-xl font-semibold text-white mb-3">Skills</h3>
                            <div className="flex flex-wrap">
                                {isEditing ? (
                                    SKILL_OPTIONS.map(skill => (
                                        <button key={skill} onClick={() => handleSkillToggle(skill)} className={`inline-block text-xs font-medium mr-2 mb-2 px-2.5 py-1 rounded-full border transition-colors ${editedProfile.skills.includes(skill) ? 'bg-brand-secondary text-white border-brand-secondary' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'}`}>
                                            {editedProfile.skills.includes(skill) ? '✓ ' : '+ '}{skill}
                                        </button>
                                    ))
                                ) : (
                                    userProfile.skills.map(skill => <SkillTag key={skill}>{skill}</SkillTag>)
                                )}
                                 { !isEditing && userProfile.skills.length === 0 && <p className="text-gray-500">No skills added yet.</p>}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-white mb-3">Interests</h3>
                            <div className="flex flex-wrap">
                                {isEditing ? (
                                    INTEREST_OPTIONS.map(interest => (
                                        <button key={interest} onClick={() => handleInterestToggle(interest)} className={`inline-block text-xs font-medium mr-2 mb-2 px-2.5 py-1 rounded-full border transition-colors ${editedProfile.interests.includes(interest) ? 'bg-brand-primary text-white border-brand-primary' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'}`}>
                                            {editedProfile.interests.includes(interest) ? '✓ ' : '+ '}{interest}
                                        </button>
                                    ))
                                ) : (
                                    userProfile.interests.map(interest => <SkillTag key={interest} className="bg-brand-primary/20 text-indigo-300">{interest}</SkillTag>)
                                )}
                                { !isEditing && userProfile.interests.length === 0 && <p className="text-gray-500">No interests added yet.</p>}
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-xl font-semibold text-white">Past Projects</h3>
                                {isEditing && <Button onClick={() => handleOpenProjectModal(null)}>{ICONS.plus} Add Project</Button>}
                            </div>
                            <div className="space-y-4">
                                {(isEditing ? editedProfile.pastProjects : userProfile.pastProjects).map(project => (
                                    <div key={project.id} className="p-4 bg-gray-900 rounded-lg">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-white">{project.title}</h4>
                                                <p className="text-sm text-gray-400 mt-1">{project.description}</p>
                                                {project.link && <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-secondary hover:underline mt-1 inline-block">View Project &rarr;</a>}
                                            </div>
                                            {isEditing && (
                                                <div className="flex space-x-2 flex-shrink-0 ml-2">
                                                    <button onClick={() => handleOpenProjectModal(project)} className="text-gray-400 hover:text-white">{ICONS.edit}</button>
                                                    <button onClick={() => handleDeleteProject(project.id)} className="text-gray-400 hover:text-red-500">{ICONS.trash}</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {userProfile.pastProjects.length === 0 && !isEditing && <p className="text-gray-500">No projects added yet.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
            {currentProject && <ProjectModal project={currentProject} isOpen={isProjectModalOpen} onClose={() => setProjectModalOpen(false)} onSave={handleSaveProject} />}
        </div>
    );
};


// --- Main App Component ---
const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentPage, setCurrentPage] = useState<Page>('login');
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    
    // Data states, mimicking a backend
    const [profiles, setProfiles] = useState<Profile[]>(PROFILES);
    const [events, setEvents] = useState<Event[]>(EVENTS);
    const [teamRequests, setTeamRequests] = useState<TeamRequest[]>(TEAM_REQUESTS);

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        setCurrentPage('dashboard');
    };
    
    const handleLogout = () => {
        setCurrentUser(null);
        setCurrentPage('login');
    };

    const handleNavigate = (page: Page) => {
        setCurrentPage(page);
        if (page === 'dashboard') {
            setSelectedEventId(null);
        }
    };
    
    const handleSelectEvent = (eventId: string) => {
        setSelectedEventId(eventId);
        setCurrentPage('eventDetail');
    };
    
    const handleUpdateProfile = useCallback((updatedProfile: Profile) => {
        setProfiles(prevProfiles => prevProfiles.map(p => p.userId === updatedProfile.userId ? updatedProfile : p));
    }, []);

    const handleCreateEvent = useCallback((newEvent: Event) => {
        setEvents(prevEvents => [newEvent, ...prevEvents]);
    }, []);
    
    const handleSendRequest = useCallback((fromUserId: string, toUserId: string, eventId: string) => {
        const newRequest: TeamRequest = {
            id: `tr${Date.now()}`,
            fromUserId, toUserId, eventId,
            status: RequestStatus.PENDING,
        };
        setTeamRequests(prev => [...prev, newRequest]);
        alert(`Request sent to ${getUserById(toUserId, USERS)?.name}!`);
    }, []);

    const handleAcceptRequest = useCallback((requestId: string) => {
        setTeamRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: RequestStatus.ACCEPTED } : r));
    }, []);

    const handleRejectRequest = useCallback((requestId: string) => {
        setTeamRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: RequestStatus.REJECTED } : r));
    }, []);
    
    if (!currentUser) {
        return <LoginPage onLogin={handleLogin} />;
    }

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage 
                            currentUser={currentUser} 
                            events={events} 
                            onSelectEvent={handleSelectEvent} 
                            onCreateEvent={handleCreateEvent}
                            users={USERS}
                            teamRequests={teamRequests}
                            onAcceptRequest={handleAcceptRequest}
                            onRejectRequest={handleRejectRequest}
                        />;
            case 'profile':
                return <ProfilePage currentUser={currentUser} profiles={profiles} onUpdateProfile={handleUpdateProfile} />;
            case 'eventDetail':
                if (selectedEventId) {
                    return <EventDetailPage
                                eventId={selectedEventId}
                                currentUser={currentUser}
                                onBack={() => handleNavigate('dashboard')}
                                users={USERS}
                                profiles={profiles}
                                events={events}
                                teamRequests={teamRequests}
                                onSendRequest={handleSendRequest}
                            />;
                }
                // Fallback to dashboard
                setCurrentPage('dashboard');
                return <DashboardPage 
                            currentUser={currentUser} 
                            events={events} 
                            onSelectEvent={handleSelectEvent} 
                            onCreateEvent={handleCreateEvent}
                            users={USERS}
                            teamRequests={teamRequests}
                            onAcceptRequest={handleAcceptRequest}
                            onRejectRequest={handleRejectRequest}
                        />;
            default:
                return <DashboardPage 
                            currentUser={currentUser} 
                            events={events} 
                            onSelectEvent={handleSelectEvent} 
                            onCreateEvent={handleCreateEvent}
                            users={USERS}
                            teamRequests={teamRequests}
                            onAcceptRequest={handleAcceptRequest}
                            onRejectRequest={handleRejectRequest}
                        />;
        }
    };

    return (
        <div className="min-h-screen bg-brand-dark">
            <Header currentUser={currentUser} onNavigate={handleNavigate} onLogout={handleLogout} teamRequests={teamRequests} />
            <main>
                {renderPage()}
            </main>
        </div>
    );
};

export default App;