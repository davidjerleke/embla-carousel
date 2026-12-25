import EmblaCarousel from '../components/EmblaCarousel'
import { mockTestElements } from './mocks'
import { FIXTURE_SCROLL_TO_SNAP_LTR } from './fixtures/goTo-ltr.fixture'
import { FIXTURE_LOOP_LTR_1 } from './fixtures/loop-ltr.fixture'

describe('➡️  goTo - Horizontal LTR', () => {
  describe('Starts scrolling to correct snap when INSTANT parameter is FALSE and slidesToScroll is:', () => {
    test('Default (1)', (done) => {
      const emblaApi = EmblaCarousel(
        mockTestElements(FIXTURE_SCROLL_TO_SNAP_LTR)
      )
      const { scrollSnaps } = emblaApi.internalEngine()
      const firstIndex = 0
      const lastIndex = emblaApi.snapList().length - 1
      const animationStart = jest.spyOn(
        emblaApi.internalEngine().animation,
        'start'
      )

      let snapIndex = firstIndex

      while (snapIndex !== lastIndex) {
        emblaApi.goTo(snapIndex)
        expect(emblaApi.selectedSnap()).toBe(snapIndex)
        expect(emblaApi.internalEngine().target.get()).toBe(
          scrollSnaps[snapIndex]
        )
        expect(animationStart).toHaveBeenCalledTimes(snapIndex)
        snapIndex += 1
      }

      done()
    })

    test('"auto"', (done) => {
      const emblaApi = EmblaCarousel(
        mockTestElements(FIXTURE_SCROLL_TO_SNAP_LTR),
        { slidesToScroll: 'auto' }
      )
      const { scrollSnaps } = emblaApi.internalEngine()
      const firstIndex = 0
      const lastIndex = emblaApi.snapList().length - 1
      const animationStart = jest.spyOn(
        emblaApi.internalEngine().animation,
        'start'
      )

      let snapIndex = firstIndex

      while (snapIndex !== lastIndex) {
        emblaApi.goTo(snapIndex)
        expect(emblaApi.selectedSnap()).toBe(snapIndex)
        expect(emblaApi.internalEngine().target.get()).toBe(
          scrollSnaps[snapIndex]
        )
        expect(animationStart).toHaveBeenCalledTimes(snapIndex)
        snapIndex += 1
      }

      done()
    })
  })

  describe('Instantly scrolls to correct snap when INSTANT parameter is TRUE and slidesToScroll is:', () => {
    test('Default (1)', (done) => {
      const emblaApi = EmblaCarousel(
        mockTestElements(FIXTURE_SCROLL_TO_SNAP_LTR)
      )
      const { scrollSnaps } = emblaApi.internalEngine()
      const firstIndex = 0
      const lastIndex = emblaApi.snapList().length - 1
      const container = emblaApi.containerNode()

      let snapIndex = firstIndex

      while (snapIndex !== lastIndex) {
        emblaApi.goTo(snapIndex, true)
        expect(emblaApi.selectedSnap()).toBe(snapIndex)
        expect(emblaApi.internalEngine().target.get()).toBe(
          scrollSnaps[snapIndex]
        )
        expect(container.style.transform).toBe(
          `translate3d(${scrollSnaps[snapIndex]}px,0px,0px)`
        )
        snapIndex += 1
      }

      done()
    })

    test('"auto"', (done) => {
      const emblaApi = EmblaCarousel(
        mockTestElements(FIXTURE_SCROLL_TO_SNAP_LTR),
        { slidesToScroll: 'auto' }
      )
      const { scrollSnaps } = emblaApi.internalEngine()
      const firstIndex = 0
      const lastIndex = emblaApi.snapList().length - 1
      const container = emblaApi.containerNode()

      let snapIndex = firstIndex

      while (snapIndex !== lastIndex) {
        emblaApi.goTo(snapIndex, true)
        expect(emblaApi.selectedSnap()).toBe(snapIndex)
        expect(emblaApi.internalEngine().target.get()).toBe(
          scrollSnaps[snapIndex]
        )
        expect(container.style.transform).toBe(
          `translate3d(${scrollSnaps[snapIndex]}px,0px,0px)`
        )
        snapIndex += 1
      }

      done()
    })
  })

  describe('Wraps indexes beyond one full loop when loop is enabled:', () => {
    test('Negative goTo and snapIndex wrap to the last snap', () => {
      const emblaApi = EmblaCarousel(mockTestElements(FIXTURE_LOOP_LTR_1), {
        loop: true
      })
      const snapCount = emblaApi.snapList().length
      const lastIndex = snapCount - 1

      expect(emblaApi.snapIndex(-snapCount - 1)).toBe(lastIndex)

      emblaApi.goTo(-snapCount - 1, true)
      expect(emblaApi.selectedSnap()).toBe(lastIndex)

      emblaApi.goTo(-2 * snapCount - 1, true)
      expect(emblaApi.selectedSnap()).toBe(lastIndex)
    })
  })
})
