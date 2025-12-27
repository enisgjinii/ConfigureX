"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Users,
    Plus,
    Trash2,
    Mail,
    Loader2,
    Crown,
    UserPlus,
    Settings,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    serverTimestamp,
} from "firebase/firestore";

interface TeamMember {
    id: string;
    email: string;
    role: "owner" | "admin" | "member";
    status: "active" | "pending" | "inactive";
    invitedAt: Date;
    joinedAt?: Date;
}

interface Team {
    id: string;
    name: string;
    ownerId: string;
    ownerEmail: string;
    seats: number;
    usedSeats: number;
    createdAt: Date;
}

export default function TeamPage() {
    const { user } = useAuth();
    const [team, setTeam] = useState<Team | null>(null);
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isInviting, setIsInviting] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [newTeamName, setNewTeamName] = useState("");

    const fetchTeamData = useCallback(async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            // Check if user is part of a team
            const memberQuery = query(
                collection(db, "team_members"),
                where("userId", "==", user.uid)
            );
            const memberSnap = await getDocs(memberQuery);

            if (!memberSnap.empty) {
                const memberData = memberSnap.docs[0].data();
                const teamId = memberData.teamId;

                // Get team details
                const teamDoc = await getDoc(doc(db, "teams", teamId));
                if (teamDoc.exists()) {
                    const teamData = teamDoc.data();
                    setTeam({
                        id: teamDoc.id,
                        name: teamData.name,
                        ownerId: teamData.ownerId,
                        ownerEmail: teamData.ownerEmail,
                        seats: teamData.seats || 5,
                        usedSeats: teamData.usedSeats || 1,
                        createdAt: teamData.createdAt?.toDate() || new Date(),
                    });

                    // Get team members
                    const membersQuery = query(
                        collection(db, "team_members"),
                        where("teamId", "==", teamId)
                    );
                    const membersSnap = await getDocs(membersQuery);
                    const membersData: TeamMember[] = [];
                    membersSnap.forEach((doc) => {
                        const d = doc.data();
                        membersData.push({
                            id: doc.id,
                            email: d.email,
                            role: d.role,
                            status: d.status,
                            invitedAt: d.invitedAt?.toDate() || new Date(),
                            joinedAt: d.joinedAt?.toDate(),
                        });
                    });
                    setMembers(membersData);
                }
            }
        } catch (error) {
            console.error("Failed to fetch team data:", error);
            toast.error("Failed to load team data");
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchTeamData();
    }, [fetchTeamData]);

    const handleCreateTeam = async () => {
        if (!user || !newTeamName) return;

        try {
            const teamId = `team_${user.uid}`;

            await setDoc(doc(db, "teams", teamId), {
                name: newTeamName,
                ownerId: user.uid,
                ownerEmail: user.email,
                seats: 5, // Default seats
                usedSeats: 1,
                createdAt: serverTimestamp(),
            });

            await setDoc(doc(db, "team_members", `${teamId}_${user.uid}`), {
                teamId,
                userId: user.uid,
                email: user.email,
                role: "owner",
                status: "active",
                invitedAt: serverTimestamp(),
                joinedAt: serverTimestamp(),
            });

            toast.success("Team created successfully!");
            setIsCreateDialogOpen(false);
            setNewTeamName("");
            await fetchTeamData();
        } catch (error) {
            console.error("Failed to create team:", error);
            toast.error("Failed to create team");
        }
    };

    const handleInviteMember = async () => {
        if (!user || !team || !inviteEmail) return;

        if (members.length >= team.seats) {
            toast.error("Team is at capacity. Please upgrade to add more members.");
            return;
        }

        setIsInviting(true);
        try {
            const memberId = `${team.id}_${inviteEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;

            await setDoc(doc(db, "team_members", memberId), {
                teamId: team.id,
                email: inviteEmail,
                role: "member",
                status: "pending",
                invitedAt: serverTimestamp(),
                invitedBy: user.uid,
            });

            await updateDoc(doc(db, "teams", team.id), {
                usedSeats: members.length + 1,
            });

            toast.success(`Invitation sent to ${inviteEmail}`);
            setInviteEmail("");
            await fetchTeamData();
        } catch (error) {
            console.error("Failed to invite member:", error);
            toast.error("Failed to invite member");
        } finally {
            setIsInviting(false);
        }
    };

    const handleRemoveMember = async (memberId: string, email: string) => {
        if (!team || !confirm(`Remove ${email} from the team?`)) return;

        try {
            await deleteDoc(doc(db, "team_members", memberId));
            await updateDoc(doc(db, "teams", team.id), {
                usedSeats: Math.max(1, members.length - 1),
            });

            toast.success(`${email} removed from team`);
            await fetchTeamData();
        } catch (error) {
            console.error("Failed to remove member:", error);
            toast.error("Failed to remove member");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    // No team - show create option
    if (!team) {
        return (
            <div className="p-6 lg:p-8 max-w-2xl mx-auto">
                <Card className="text-center p-8">
                    <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Team Collaboration</h2>
                    <p className="text-muted-foreground mb-6">
                        Create a team to collaborate with your colleagues on 3D projects.
                    </p>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg">
                                <Plus className="h-5 w-5 mr-2" />
                                Create Team
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create a Team</DialogTitle>
                                <DialogDescription>
                                    Enter a name for your team. You can invite members after creating.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                                <Input
                                    placeholder="Team name"
                                    value={newTeamName}
                                    onChange={(e) => setNewTeamName(e.target.value)}
                                />
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleCreateTeam} disabled={!newTeamName}>
                                    Create Team
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </Card>
            </div>
        );
    }

    const isOwner = team.ownerId === user?.uid;

    return (
        <div className="p-6 lg:p-8 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Users className="h-8 w-8" />
                        {team.name}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your team members and collaboration
                    </p>
                </div>
                {isOwner && (
                    <Button variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Team Settings
                    </Button>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Members
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{members.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Available Seats
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">
                            {team.seats - members.length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-500">
                            {members.filter((m) => m.status === "active").length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Pending
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">
                            {members.filter((m) => m.status === "pending").length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Invite Member */}
            {isOwner && members.length < team.seats && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserPlus className="h-5 w-5" />
                            Invite Team Member
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-2">
                            <Input
                                placeholder="colleague@example.com"
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                className="flex-1"
                            />
                            <Button
                                onClick={handleInviteMember}
                                disabled={isInviting || !inviteEmail}
                            >
                                {isInviting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                <Mail className="h-4 w-4 mr-2" />
                                Send Invite
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Members Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Team Members</CardTitle>
                    <CardDescription>
                        {members.length} of {team.seats} seats used
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Joined</TableHead>
                                {isOwner && <TableHead className="text-right">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {members.map((member) => (
                                <TableRow key={member.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            {member.role === "owner" && (
                                                <Crown className="h-4 w-4 text-amber-500" />
                                            )}
                                            {member.email}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={member.role === "owner" ? "default" : "secondary"}
                                            className="capitalize"
                                        >
                                            {member.role}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={member.status === "active" ? "default" : "outline"}
                                            className={
                                                member.status === "active"
                                                    ? "bg-green-500/10 text-green-500"
                                                    : member.status === "pending"
                                                        ? "bg-orange-500/10 text-orange-500"
                                                        : ""
                                            }
                                        >
                                            {member.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {member.joinedAt
                                            ? member.joinedAt.toLocaleDateString()
                                            : "Pending"}
                                    </TableCell>
                                    {isOwner && (
                                        <TableCell className="text-right">
                                            {member.role !== "owner" && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleRemoveMember(member.id, member.email)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
