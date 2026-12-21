import { Cookie, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-md">
              <Cookie className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-heading font-semibold text-lg text-foreground">
              SnackHub
            </h1>
          </div>

          <Button variant="ghost" size="icon" asChild>
            <Link to="/admin/login" aria-label="Admin">
              <Settings className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
