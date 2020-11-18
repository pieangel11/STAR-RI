"""Generate the vertical SNS short from original vector shapes. Python 3.11 + Pillow."""
from functools import lru_cache
from math import sin, cos, pi, tau
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont
import os

OUT = Path(__file__).resolve().parents[1] / "assets"
FONT = os.environ.get("STAR_FONT", "C:/Windows/Fonts/NotoSansKR-VF.ttf")
# W와 H는 출력 크기입니다. S배로 그린 뒤 축소해 사선과 글자 가장자리를 부드럽게 만듭니다.
W, H, S = 540, 960, 2
GOLD, WHITE, LILAC, INK = "#ffdc61", "#fff8e7", "#c8c2ff", "#151338"


@lru_cache(None)
def font(size, weight):
    face = ImageFont.truetype(FONT, S * size)
    face.set_variation_by_axes([weight])
    return face


def label(x, y, text, size, color=WHITE, weight=850):
    pen.text((x*S, y*S), text, font=font(size, weight), fill=color, anchor="mm")


def box(x, y, w, h, r, color, border=None):
    pen.rounded_rectangle((x*S, y*S, (x+w)*S, (y+h)*S), r*S, color, border, S)


def dot(x, y, r, color, ry=None):
    h = ry or r
    pen.ellipse(((x-r)*S, (y-h)*S, (x+r)*S, (y+h)*S), color)


def stroke(points, color, width=2):
    pen.line([(x*S, y*S) for x, y in points], color, width=round(width*S), joint="curve")


def polygon(points, color):
    pen.polygon([(x*S, y*S) for x, y in points], color)


def twinkle(x, y, r, color):
    polygon([(x+r*cos(i*pi/4)*(1 if i%2 == 0 else .27),
              y+r*sin(i*pi/4)*(1 if i%2 == 0 else .27)) for i in range(8)], color)


def skyline():
    # Lanterns, apartments, the arched footbridge and the stream.
    rng = Random(11)
    for i in range(80):
        dot(rng.randrange(W), rng.randrange(740), rng.choice([.6, 1, 1.5]), "#726fc4")
    for y, color in [(700, "#242058"), (765, "#302878")]:
        for x in range(-5, W, 35):
            top = y - rng.randint(22, 110)
            box(x, top, 33, 790-top, 2, color)
            for row in range(top+9, y, 13):
                for col in range(x+5, x+30, 9):
                    if rng.random() < .4:
                        box(col, row, 4, 6, 1, rng.choice(["#8877cb", "#ffd28b", "#5c51a9"]))
    box(0, 776, W, 184, 0, "#1b225e")
    for i in range(150):
        x, y = rng.randrange(W), rng.randrange(784, H)
        stroke([(x, y), (x+rng.randint(4, 32), y)], rng.choice(["#383778", "#454592", "#292e75"]), 2)
    for x in [0, 68, 408, 476]:
        box(x, 714, 66, 87, 3, "#483267")
        box(x+10, 735, 46, 52, 2, "#ffab6d")
        for pane in [x+24, x+40]:
            stroke([(pane, 735), (pane, 787)], "#724755", 3)
        for i in range(7):
            box(x+i*10-2, 711, 10, 28, 4, "#ff838f" if i % 2 else WHITE)
    for offset, color, weight in [(0, "#6457b3", 5), (34, "#110e31", 25), (29, GOLD, 4)]:
        stroke([(x, 709+offset+((x-270)/21)**2) for x in range(118, 424)], color, weight)
    for x in range(120, 421, 30):
        y = 709 + ((x-270)/21)**2
        stroke([(x, y), (x, y+26)], "#7363cc", 4)
        dot(x, y, 4, GOLD)
    for x in [151, 389]:
        stroke([(x, 678), (x, 775)], INK, 6)
        box(x-10, 659, 20, 33, 6, GOLD)
        dot(x, 670, 6, WHITE)
    box(180, 54, 180, 40, 20, "#292460", "#564b96")
    label(239, 73, "별빛신사리", 16, GOLD, 750)
    twinkle(285, 74, 7, GOLD)
    label(323, 73, "신림역", 16, GOLD, 750)


def mascot(cx, cy, size, angle, blink):
    def uv(x, y):
        return (cx+size*(x*cos(angle)-y*sin(angle)), cy+size*(x*sin(angle)+y*cos(angle)))
    # Rounded tips built from quadratic curves around a five-point star.
    vertices = []
    for i in range(10):
        a = i*pi/5-pi/2
        r = 1.22 if i%2 == 0 else .64
        vertices.append((r*cos(a), r*sin(a)))
    points = []
    for i, (x,y) in enumerate(vertices):
        px, py = vertices[i-1]
        nx, ny = vertices[(i+1)%10]
        radius = .32 if i%2 == 0 else .10
        for j in range(13):
            t = j/12
            points.append((x+radius*((1-t)**2*(px-x)+t*t*(nx-x)),
                           y+radius*((1-t)**2*(py-y)+t*t*(ny-y))))
    for dy, k, color in [(.07, 1.04, "#552147"), (.07, 1, "#fa863c"), (0, 1, "#fff4af"),
                         (.02, .98, "#ffbc31"), (-.01, .945, GOLD)]:
        polygon([uv(x*k, y*k+dy) for x,y in points], color)
    for side in [-1,1]:
        dot(*uv(side*.39,.14), size*.116, "#ff9665", size*.068)
        ex, ey = uv(side*.25, -.03)
        if blink:
            stroke([uv(side*.25+v, -.02+v*v*8) for v in [-.075,0,.075]], INK, max(2,size*.04))
        else:
            dot(ex, ey, size*.065, INK, size*.091)
            dot(ex+size*.014, ey-size*.038, size*.021, WHITE)
    stroke([uv(i/100,.21-5*(i/100)**2) for i in range(-13,14)], INK, size*.04)
    dot(*uv(-.08,-.72), .056*size, WHITE)


def smooth(v):
    v = max(0, min(v, 1))
    return v*v*(3-2*v)


def scene(frame):
    global pen
    image = base.copy()
    pen = ImageDraw.Draw(image)
    page, step = divmod(frame, 50)
    t = step/50
    drift = tau*frame/50
    for i, (x,y) in enumerate([(60,125),(474,265),(418,372),(46,529),(481,602),(170,334)]):
        twinkle(x,y, 7+5*sin(drift+i), WHITE if i%2 else GOLD)
    for i in range(10):
        y = 790+i*15
        x = 270+sin(drift+i*3)*16
        stroke([(x-18-i,y), (x+18+i,y)], "#b67ea2" if i%2 else "#ffb175", 3)
    titles = [("오늘 신림에서", "뭐 먹지?"), ("나의 취향이", "별자리가 된다면?"), ("별빛내린천 따라", "맛집 찾으러 가자!")]
    for j, text in enumerate(titles[page]):
        dy = 28*(1-smooth((step-2*j)/7))
        label(270, 164+j*74+dy, text, [61,53,51][page], GOLD if j else WHITE, 900)
    if page == 1:
        coords = [(96,393),(148,336),(216,358),(270,418),(332,358),(406,336),(446,393),(270,570),(96,393)]
        extent = min(8, t*15)
        count = int(extent)
        line = coords[:count+1]
        if count < 8:
            a,b = coords[count:count+2]
            line.append(tuple(v+(w-v)*(extent-count) for v,w in zip(a,b)))
        stroke(line, "#baa8ff", 3)
        for x,y in coords[:count+1]:
            dot(x,y,9,"#7862bd")
            twinkle(x,y,13,WHITE)
        mascot(270, 429+8*sin(drift), 82, .13*sin(drift), step in [31,32])
        label(270,621,"12문제 풀고 맛집 3곳 추천받기",24,WHITE,800)
    else:
        for front in [False, True]:
            if front:
                mascot(270,448+13*sin(drift), (121 if page==0 else 111)+7*sin(2*drift),
                       .16*sin(drift)-.08, step in [20,21])
            def orbit(a):
                return 270+202*cos(a), 455+64*sin(a)-47*cos(a)
            stroke([orbit(pi*i/100 + (0 if front else pi)) for i in range(101)], "#ab9ffb", 2)
            for i in range(6):
                a = drift/2 + tau*i/6
                if (sin(a)>=0) == front:
                    x,y = orbit(a)
                    dot(x,y,8+sin(a)*3, [WHITE,GOLD,"#ff92b4"][i%3])
        box(85,600,370,60,30, GOLD if page==2 else "#343171")
        label(270,628,["100곳 중 내 취향은 어디?", "", "별빛신사리 상점자리 도감"][page],24, INK if page==2 else WHITE)
    label(270,854,["신림역 사거리  ·  별빛내린천","18개 상점자리  ·  54가지 이야기","포춘쿠키  ·  MBTI 맛집  ·  밸런스게임"][page],19, WHITE,700)
    for i in range(3):
        box(194+52*i,899,46,4,2,"#494985")
        if page>=i:
            box(194+52*i,899,46*(1 if i<page else t),4,2,GOLD)
    return image.resize((W,H),Image.Resampling.LANCZOS)


if __name__ == "__main__":
    base = Image.new("RGB", (W*S,H*S), "#100e39")
    pen = ImageDraw.Draw(base)
    skyline()
    # One palette for stable lettering and smaller GIF differences.
    sample = Image.new("RGB",(W*3,H))
    for i in range(3):
        sample.paste(scene(i*50+34),(W*i,0))
    palette = sample.quantize(256)
    frames = [scene(i).quantize(palette=palette,dither=Image.Dither.NONE) for i in range(150)]
    frames[0].save(OUT/"sinsari.gif", save_all=True, append_images=frames[1:], duration=80, loop=0,
                   disposal=1, optimize=False)
