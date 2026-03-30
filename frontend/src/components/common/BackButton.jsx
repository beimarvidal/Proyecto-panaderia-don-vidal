import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";

function BackButton({ to = -1, children = "Volver" }) {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(to);
  };

  return (
    <Button variant="outline" onClick={handleBack} className="gap-2">
      <ArrowLeft size={16} />
      {children}
    </Button>
  );
}

export default BackButton;