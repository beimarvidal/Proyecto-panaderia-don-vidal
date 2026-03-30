import Card from "./Card";
import Button from "./Button";
import { Sparkles } from "lucide-react";

function ComingSoonCard({
  title = "Módulo en construcción",
  description = "Este apartado estará disponible muy pronto.",
  buttonText = "Continuar luego",
}) {
  return (
    <Card className="text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4E6B2] text-[#1E3A5F]">
        <Sparkles size={30} />
      </div>

      <h3 className="mt-4 text-xl font-bold text-[#1E3A5F]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

      <div className="mt-5">
        <Button variant="outline">{buttonText}</Button>
      </div>
    </Card>
  );
}

export default ComingSoonCard;