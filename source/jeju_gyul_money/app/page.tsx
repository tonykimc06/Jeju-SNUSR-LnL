import { LinkButton, Shell } from "@/components/ui";

export default function Home() {
  return (
    <Shell>
      <section className="grid min-h-[76vh] items-center gap-8 py-8 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="mb-3 text-lg font-black text-green-700">제주 프로그램 포인트 관리</p>
          <h1 className="text-6xl font-black tracking-normal text-stone-950 sm:text-7xl">귤머니 🍊</h1>
          <p className="mt-5 max-w-xl text-lg font-bold leading-8 text-stone-700">
            학생은 로그인 없이 자기 귤머니를 확인하고, 관리자는 지급과 장터 결제를 빠르게 처리할 수 있습니다.
          </p>
        </div>
        <div className="grid gap-3 rounded-lg border border-orange-100 bg-white p-5 shadow-sm">
          <LinkButton href="/student">내 귤머니 확인</LinkButton>
          <LinkButton href="/rank" className="bg-green-600 hover:bg-green-700">귤머니 랭킹</LinkButton>
          <LinkButton href="/admin" className="bg-stone-900 hover:bg-stone-800">관리자 로그인</LinkButton>
        </div>
      </section>
    </Shell>
  );
}
