export default function LegalPage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-3xl mx-auto prose prose-invert">
                <h1>Legal Information</h1>
                <p>Please refer to our specific legal documents below:</p>
                <ul>
                    <li><a href="/terms">Terms of Service</a></li>
                    <li><a href="/privacy">Privacy Policy</a></li>
                </ul>
                <p className="text-sm text-muted-foreground mt-8">ConfigureX Inc. is a registered entity in Delaware, USA.</p>
            </div>
        </div>
    )
}
