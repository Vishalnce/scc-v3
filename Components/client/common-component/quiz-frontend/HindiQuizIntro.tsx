import { AiOutlineThunderbolt } from "react-icons/ai";
import { CiClock2 } from "react-icons/ci";

type HindiQuizIntroProps = {
  onStart: () => void;
  totalQuestion: number;
  timeLimit: number;
};

export default function HindiQuizIntro({
  onStart,
  totalQuestion,
  timeLimit,
}: HindiQuizIntroProps) {
  return (
    <div className="w-full bg-white dark:bg-[#343435] my-4 flex flex-col justify-center px-4 shadow-[0_2px_10px_rgba(0,0,0,0.3)] rounded-xl pt-8 pb-12">
      <div className="flex flex-row justify-between gap-2 my-4">
        <div className="flex flex-row gap-4">
          <div className="bg-[#047077] rounded-xl w-14 h-14 shrink-0 flex items-center justify-center">
            <AiOutlineThunderbolt className="size-8 text-white" />
          </div>

          <div className="flex flex-col text-start">
            <p className="font-bold text-2xl dark:text-white">त्वरित क्विज़</p>
            <p className="text-[#6F6F6F] dark:text-white">
              अपने ज्ञान की जाँच करें
            </p>
          </div>
        </div>

        <div className="bg-[#F4F4FC] px-4 py-1 rounded-xl flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#11C352] inline-block" />
          लाइव
        </div>
      </div>

      <div className="flex flex-row justify-start my-4 gap-6">
        <p className="text-[#6F6F6F] dark:text-white">
          <span className="font-semibold p-2 bg-[#EEF5FF] text-[#24B3CB] rounded-full">
            {totalQuestion}
          </span>{" "}
          प्रश्न
        </p>

        <div className="flex flex-row gap-2">
          <CiClock2 className="my-auto size-6 text-[#6F6F6F] dark:text-white" />
          <p className="text-[#6F6F6F] dark:text-white">{timeLimit} मिनट</p>
        </div>
      </div>

      <div>
        <p className="font-bold text-xl max-md:text-lg dark:text-white">
          नीचे दिए गए निर्देश ध्यान से पढ़ें:
        </p>

        <ul className="text-[#6F6F6F] dark:text-white text-lg max-md:text-sm py-2 space-y-2">
          <li>क्विज़ शुरू करने के लिए “क्विज़ शुरू करें” पर क्लिक करें।</li>
          <li>सभी प्रश्नों के उत्तर दें या न पता होने पर छोड़ दें।</li>
          <li>अंतिम प्रश्न के बाद अपना नाम और ईमेल दर्ज करें।</li>
          <li>अपना स्कोर देखने के लिए “परिणाम देखें” पर क्लिक करें।</li>
          <li>समाधान देखें और अपनी तैयारी बेहतर करें।</li>
        </ul>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="bg-[#047077] text-white rounded-2xl py-2 px-4 w-full"
      >
        क्विज़ शुरू करें
      </button>
    </div>
  );
}
