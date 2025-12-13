export default function PrivacyPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <p>Last updated: December 7, 2024</p>
          <p>
            Your privacy is important to us. This policy explains how ConfigureX
            collects and uses your data.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            1. Data Collection
          </h2>
          <p>
            We collect information you provide directly (email, name) and usage
            data from your interactions with our service (uploaded models,
            configuration stats).
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            2. Data Usage
          </h2>
          <p>
            We use your data to provide, maintain, and improve our services, and
            to communicate with you about updates and storage limits.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            3. Cookies
          </h2>
          <p>
            We use essential cookies for authentication and analytical cookies
            to understand how our site is used.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            4. Contact
          </h2>
          <p>
            If you have questions about this policy, please contact
            privacy@configurex.com.
          </p>
        </div>
      </div>
    </div>
  );
}
