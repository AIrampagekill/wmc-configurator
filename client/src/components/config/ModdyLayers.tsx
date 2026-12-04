import { isQuestionActive, questionStatesForConfigurator, type ModdyConfiguratorModel } from "@/lib/moddy-configurators";

interface ModdyLayersProps {
  model: ModdyConfiguratorModel;
  values: Record<string, string>;
  className?: string;
  loading?: "eager" | "lazy";
}

export function ModdyLayers({ model, values, className = "", loading = "eager" }: ModdyLayersProps) {
  const questions = new Map(model.questions.map((question) => [question.id, question]));
  const states = questionStatesForConfigurator(model, values);
  const layers = model.layerOrder.flatMap((questionId, index) => {
    const question = questions.get(questionId);
    if (!question) return [];
    if (!isQuestionActive(model, questionId, values)) return [];
    if (states[questionId]?.hidden && !states[questionId]?.forcedId) return [];
    const option = question.options.find((item) => item.id === values[questionId]);
    return option?.image ? [{ questionId, option, zIndex: index + 1 }] : [];
  });

  return (
    <div role="img" aria-label={`Предпросмотр компонентной сборки ${model.family}`} className={`relative ${className}`}>
      {layers.map(({ questionId, option, zIndex }) => (
        <img
          key={`${questionId}-${option.id}`}
          src={option.image!}
          alt=""
          draggable={false}
          loading={loading}
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
          style={{ zIndex }}
        />
      ))}
    </div>
  );
}
