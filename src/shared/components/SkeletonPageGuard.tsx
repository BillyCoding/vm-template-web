export function SkeletonPageGuard() {
  return (
    <>
      <div className='flex h-[100dvh] w-full flex-col items-center overflow-hidden'>
        <div className='flex h-16 w-full justify-center border-b border-dashed'>
          <div className='flex h-full w-full max-w-[1980px]'>
            <div className='flex h-full min-w-32 items-center border-r border-dashed px-5 md:min-w-60'>
              <h1 className='text-2xl font-bold text-primary md:text-3xl'>
                Fiscal Remoto
              </h1>
            </div>
            <div className='flex w-full items-center justify-end px-5'>
              <div className='flex items-center gap-2'></div>
            </div>
          </div>
        </div>
        <div className='flex h-full w-full max-w-[1980px]'>
          <div
            className='hidden h-full min-w-60 flex-col justify-between border-r border-dashed px-2 pt-6 pb-2 md:flex'
            style={{
              height: 'calc(100dvh - 64px)',
            }}
          ></div>
          <main
            style={{
              height: 'calc(100dvh - 64px)',
            }}
            className='flex h-full w-full justify-center overflow-hidden'
          >
            <div className='flex h-full w-full self-center'></div>
          </main>
        </div>
      </div>
    </>
  );
}
