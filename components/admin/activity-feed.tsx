import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const activityData = [
    {
        id: "1",
        user: {
            name: "Jackson Lee",
            avatar: "https://randomuser.me/api/portraits/men/32.jpg",
            initials: "JL",
        },
        action: "uploaded a new model",
        target: "Chair V2",
        time: "2 minutes ago",
    },
    {
        id: "2",
        user: {
            name: "Olivia Martin",
            avatar: "https://randomuser.me/api/portraits/women/44.jpg",
            initials: "OM",
        },
        action: "created a new client",
        target: "Acme Corp",
        time: "1 hour ago",
    },
    {
        id: "3",
        user: {
            name: "Isabella Nguyen",
            avatar: "",
            initials: "IN",
        },
        action: "deleted a model",
        target: "Old Table",
        time: "3 hours ago",
    },
    {
        id: "4",
        user: {
            name: "William Kim",
            avatar: "https://randomuser.me/api/portraits/men/11.jpg",
            initials: "WK",
        },
        action: "updated subscription",
        target: "Pro Plan",
        time: "5 hours ago",
    },
    {
        id: "5",
        user: {
            name: "Sofia Davis",
            avatar: "",
            initials: "SD",
        },
        action: "logged in",
        target: "",
        time: "1 day ago",
    },
]

export function ActivityFeed() {
    return (
        <div className="space-y-8">
            {activityData.map((item) => (
                <div key={item.id} className="flex items-center">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={item.user.avatar} alt="Avatar" />
                        <AvatarFallback>{item.user.initials}</AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                            {item.user.name} <span className="text-muted-foreground font-normal">{item.action}</span>{" "}
                            {item.target && <span className="font-medium text-primary">{item.target}</span>}
                        </p>
                        <p className="text-sm text-muted-foreground">{item.time}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}
