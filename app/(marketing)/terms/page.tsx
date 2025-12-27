export default function TermsPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <p>Last updated: December 7, 2024</p>
          <p>
            Welcome to ConfigureX. By accessing our website, you agree to these
            terms.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            1. License
          </h2>
          <p>
            We grant you a limited, non-exclusive license to use our 3D
            configuration software primarily for e-commerce purposes.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            2. Restrictions
          </h2>
          <p>
            You may not reverse engineer, decompile, or disassemble our
            proprietary 3D viewer technology.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            3. Termination
          </h2>
          <p>
            We reserve the right to terminate accounts that violate our usage
            policies or illegal content restrictions.
          </p>

          <h2 className="text-2xl font-bold text-foreground mt-8">
            4. Liability
          </h2>
          <p>
            ConfigureX is provided &quot;as is&quot;. We are not liable for any
            lost profits or data resulting from the use of our service.
          </p>
        </div>
      </div>
    </div>
  );
}
