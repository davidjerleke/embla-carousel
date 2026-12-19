import AutoScroll from '../components/AutoScroll'
import EmblaCarousel, { EmblaCarouselType } from 'embla-carousel'
import { mockTestElements } from '../../../embla-carousel/src/__tests__/mocks'
import { FIXTURE_CONSTRUCTOR_1 } from '../../../embla-carousel/src/__tests__/fixtures/constructor.fixture'

describe('AutoScroll reset', () => {
  let emblaApi: EmblaCarouselType
  let autoScroll: ReturnType<typeof AutoScroll>

  beforeEach(() => {
    jest.useFakeTimers()
    autoScroll = AutoScroll({ startDelay: 0 })
    emblaApi = EmblaCarousel(mockTestElements(FIXTURE_CONSTRUCTOR_1), {}, [
      autoScroll
    ])
    autoScroll.play()
  })

  afterEach(() => {
    emblaApi.destroy()
    jest.clearAllTimers()
    jest.useRealTimers()
  })

  test('Restarts when the carousel settles after reset', () => {
    autoScroll.reset()
    expect(autoScroll.isPlaying()).toBe(false)

    emblaApi.createEvent('settle', null).emit()

    expect(autoScroll.isPlaying()).toBe(true)
  })

  test('Does not restart after an explicit stop while waiting to settle', () => {
    const onPlay = jest.fn()
    emblaApi.on('autoscroll:play', onPlay)
    autoScroll.reset()
    autoScroll.stop()

    emblaApi.createEvent('settle', null).emit()

    expect(autoScroll.isPlaying()).toBe(false)
    jest.advanceTimersByTime(1000)
    expect(onPlay).not.toHaveBeenCalled()
  })

  test('Does not restart after pointerdown while waiting to settle', () => {
    autoScroll.reset()
    emblaApi.createEvent('pointerdown', new MouseEvent('mousedown')).emit()

    emblaApi.createEvent('settle', null).emit()

    expect(autoScroll.isPlaying()).toBe(false)
  })

  test('Does not restart after slidefocus while waiting to settle', () => {
    autoScroll.reset()
    emblaApi.createEvent('slidefocus', new FocusEvent('focus')).emit()

    emblaApi.createEvent('settle', null).emit()

    expect(autoScroll.isPlaying()).toBe(false)
  })

  test('Does not restart after destruction while waiting to settle', () => {
    autoScroll.reset()
    autoScroll.destroy()

    emblaApi.createEvent('settle', null).emit()

    expect(autoScroll.isPlaying()).toBe(false)
  })
})
