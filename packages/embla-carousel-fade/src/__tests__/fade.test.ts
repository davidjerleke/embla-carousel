import EmblaCarousel, { EmblaCarouselType } from 'embla-carousel'
import { mockTestElements } from '../../../embla-carousel/src/__tests__/mocks'
import Fade from '../components/Fade'

type AxisType = 'x' | 'y'

function setup(
  axis: AxisType,
  width: number,
  height: number,
  slideCount: number,
  loop: boolean = false
): EmblaCarouselType {
  const isVertical = axis === 'y'
  const root = mockTestElements({
    containerOffset: {
      offsetWidth: width,
      offsetHeight: height,
      offsetLeft: 0,
      offsetTop: 0
    },
    slideOffsets: Array.from({ length: slideCount }, (_, index) => ({
      offsetWidth: width,
      offsetHeight: height,
      offsetLeft: isVertical ? 0 : width * index,
      offsetTop: isVertical ? height * index : 0
    })),
    endMargin: {
      property: isVertical ? 'marginBottom' : 'marginRight',
      value: 0
    }
  })
  return EmblaCarousel(root, { axis, loop }, [Fade()])
}

describe('➡️  Fade', () => {
  describe('Scroll progress is a number when the carousel has:', () => {
    test('One snap', () => {
      expect(setup('x', 300, 200, 1).scrollProgress()).toBe(0)
    })

    test('One snap and loops', () => {
      expect(setup('x', 300, 200, 1, true).scrollProgress()).toBe(0)
    })

    test('Several snaps', () => {
      const emblaApi = setup('x', 300, 200, 3)
      const progress = [0, 1, 2].map((index) => {
        emblaApi.goTo(index, true)
        return emblaApi.scrollProgress()
      })

      expect(progress).toEqual([0, 0.5, 1])
    })
  })

  describe('Hidden slides are moved out of view when the axis is:', () => {
    test('Horizontal', () => {
      const emblaApi = setup('x', 200, 400, 3)
      emblaApi.goTo(1, true)

      expect(emblaApi.slideNodes().map(({ style }) => style.transform)).toEqual(
        ['translateX(202px)', 'translateX(-200px)', 'translateX(202px)']
      )
    })

    test('Vertical', () => {
      const emblaApi = setup('y', 200, 400, 3)
      emblaApi.goTo(1, true)

      expect(emblaApi.slideNodes().map(({ style }) => style.transform)).toEqual(
        ['translateY(402px)', 'translateY(-400px)', 'translateY(402px)']
      )
    })
  })
})
