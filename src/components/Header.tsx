import { motion } from "framer-motion";
import { Cookie, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container max-w-6xl mx-auto px-4 py-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 15 }}
              className="p-2 gradient-warm rounded-xl"
            >
              <Cookie className="w-6 h-6 text-primary-foreground" />
            </motion.div>
            <div>
              <h1 className="font-heading font-bold text-xl text-foreground">
                SnackHub
              </h1>
              <p className="text-xs text-muted-foreground">Quick & Tasty</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-foreground">Order & Pay</p>
              <p className="text-xs text-muted-foreground">Get your QR bill instantly</p>
            </div>
            <Button variant="ghost" size="icon" asChild>
              <Link to="/admin/login">
                <Settings className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </header>
  );
};

export default Header;
