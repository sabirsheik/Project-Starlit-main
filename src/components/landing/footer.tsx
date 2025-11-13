import Logo from "@/components/shared/logo";

const Footer = () => {
  return (
    <footer className="border-t">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <Logo />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Coaching AI Companion. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
