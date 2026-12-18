//% helper=mapImage
//% blockIdentity="pixelArt._spriteImage"
//% pyConvertToTaggedTemplate
function img(lits: any, ...args: any[]): Image { return null }

namespace helpers {
    // Parses an arcade-style image string. Invalid characters are simply ignored
    export function mapImage(value: string) {
        const values: number[][] = [];

        let currentRow = 0;
        let currentCol = 0;
        let width = 0;

        for (let i = 0; i < value.length; i++) {
            const current = value.charAt(i);

            if (current === "\n") {
                if (currentCol > 0) {
                    width = Math.max(width, currentCol);
                    currentRow++;
                    currentCol = 0;
                }
                continue;
            }

            let pixel: number;
            switch (current) {
                case ".":
                case "#":
                case "0":
                    pixel = 0; break;
                case "1":
                    pixel = 1; break;
                case "2":
                    pixel = 2; break;
                case "3":
                    pixel = 3; break;
                case "4":
                    pixel = 4; break;
                case "5":
                    pixel = 5; break;
                case "6":
                    pixel = 6; break;
                case "7":
                    pixel = 7; break;
                case "8":
                    pixel = 8; break;
                case "9":
                    pixel = 9; break;
                case "a":
                case "A":
                    pixel = 10; break;
                case "b":
                case "B":
                    pixel = 11; break;
                case "c":
                case "C":
                    pixel = 12; break;
                case "d":
                case "D":
                    pixel = 13; break;
                case "e":
                case "E":
                    pixel = 14; break;
                case "f":
                case "F":
                    pixel = 15; break;
                default:
                    continue;
            }

            if (values.length < currentCol + 1) {
                values.push([])
            }
            if (values[currentCol].length < currentRow + 1) {
                values[currentCol].push(0)
            }
            values[currentCol][currentRow] = pixel;
            currentCol++;
        }

        const height = values.length;

        const result = new Image(width, height);

        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                const col = values[x];

                if (col) {
                    if (y < col.length) {
                        result.setPixel(x, y, col[y])
                        continue;
                    }
                }
            }
        }
        return result
    }
}

//% block="Pixel Art Plus"
//% color="#00296b"
//% icon="\uf03e"
namespace pixelArt {
    /**
     * An image.
     */
    //% blockId=minecraft_pixel_art_sprite_image
    //% block="$img"
    //% blockHidden=true
    //% shim=TD_ID
    //% img.fieldEditor="sprite"
    //% img.fieldOptions.taggedTemplate="img"
    //% img.fieldOptions.decompileIndirectFixedInstances="true"
    //% img.fieldOptions.decompileArgumentAsString="true"
    //% weight=100 duplicateShadowOnDrag
    //% help=github:makecode-minecraft-pixel-art/docs/image
    export function _spriteImage(img: Image) {
        return img;
    }

    /**
     * Draws an image at the given location using concrete blocks.
     * @param image The image to draw
     * @param position The position to draw
     * @param direction The axis to draw along
     */
    //% blockId=minecraft_pixel_art_draw_image
    //% block="draw image $image at $position along $direction"
    //% blockHidden=true
    //% image.shadow=minecraft_pixel_art_sprite_image
    //% position.shadow=minecraftCreatePosition
    //% weight=111
    //% help=github:makecode-minecraft-pixel-art/docs/draw-image
    export function drawImage(image: Image, position: Position, direction: CompassDirection) {
        const origin = position.toWorld();
        const colors = [
            WHITE_CONCRETE,
            RED_CONCRETE,
            PINK_CONCRETE,
            ORANGE_CONCRETE,
            YELLOW_CONCRETE,
            CYAN_CONCRETE,
            LIME_CONCRETE,
            BLUE_CONCRETE,
            LIGHT_BLUE_CONCRETE,
            MAGENTA_CONCRETE,
            GRAY_CONCRETE,
            PURPLE_CONCRETE,
            LIGHT_GRAY_CONCRETE,
            BROWN_CONCRETE,
            BLACK_CONCRETE
        ];

        const visited = new Image(image.width, image.height);

        // Greedily partition the image into rectangles to reduce the number of fill
        // operations we have to send to minecraft. This isn't optimal by any means
        for (let x = 0; x < image.width; x++) {
            for (let y = 0; y < image.height; y++) {
                if (visited.getPixel(x, y)) continue;

                const color = image.getPixel(x, y);
                visited.setPixel(x, y, 1);

                if (!color) continue;
                let width = 1;

                for (let x2 = x + 1; x2 < image.width; x2++) {
                    if (visited.getPixel(x2, y) || image.getPixel(x2, y) !== color) break;
                    width++;
                    visited.setPixel(x2, y, 1);
                }

                let height = 1;
                for (let y2 = y + 1; y2 < image.height; y2++) {
                    let invalid = false;
                    for (let i = 0; i < width; i++) {
                        if (visited.getPixel(x + i, y2) || image.getPixel(x + i, y2) !== color) {
                            invalid = true;
                            break;
                        }
                    }
                    if (invalid) break;
                    for (let i = 0; i < width; i++) {
                        visited.setPixel(x + i, y2, 1);
                    }
                    height++;
                }

                fillRect(origin, direction, colors[color - 1], x, y, width, height, image)
            }
        }
    }

    function fillRect(origin: Position, direction: number, block: number, x: number, y: number, width: number, height: number, image: Image) {
        let fromPosition: Position;
        let toPosition: Position;
        if (direction === CompassDirection.North) {
            fromPosition = world(
                origin.getValue(Axis.X),
                origin.getValue(Axis.Y) + image.height - y - 1,
                origin.getValue(Axis.Z) - x
            );
            toPosition = world(
                origin.getValue(Axis.X),
                origin.getValue(Axis.Y) + image.height - (y + height - 1) - 1,
                origin.getValue(Axis.Z) - (x + width - 1)
            );
        }
        else if (direction === CompassDirection.East) {
            fromPosition = world(
                origin.getValue(Axis.X) + x,
                origin.getValue(Axis.Y) + image.height - y - 1,
                origin.getValue(Axis.Z)
            );
            toPosition = world(
                origin.getValue(Axis.X) + (x + width - 1),
                origin.getValue(Axis.Y) + image.height - (y + height - 1) - 1,
                origin.getValue(Axis.Z)
            );
        }
        else if (direction === CompassDirection.South) {
            fromPosition = world(
                origin.getValue(Axis.X),
                origin.getValue(Axis.Y) + image.height - y - 1,
                origin.getValue(Axis.Z) + x
            );
            toPosition = world(
                origin.getValue(Axis.X),
                origin.getValue(Axis.Y) + image.height - (y + height - 1) - 1,
                origin.getValue(Axis.Z) + (x + width - 1)
            );
        }
        else {
            fromPosition = world(
                origin.getValue(Axis.X) - x,
                origin.getValue(Axis.Y) + image.height - y - 1,
                origin.getValue(Axis.Z)
            );
            toPosition = world(
                origin.getValue(Axis.X) - (x + width - 1),
                origin.getValue(Axis.Y) + image.height - (y + height - 1) - 1,
                origin.getValue(Axis.Z)
            );
        }

        blocks.fill(
            block,
            fromPosition,
            toPosition,
            FillOperation.Replace
        );
    }
}

//% snippet='img`.`'
//% pySnippet='img(""" . """)'
class Image {
    protected buf: number[];

    constructor(public width: number, public height: number, public x0 = 0, public y0 = 0) {
        if (!this.width) this.width = 16;
        if (!this.height) this.height = 16;
        this.buf = [];
        for (let i = 0; i < this.width * this.height; i++) {
            this.buf.push(0);
        }
    }

    setPixel(col: number, row: number, value: number) {
        if (col < this.width && row < this.height && col >= 0 && row >= 0) {
            this.buf[col + row * this.width] = value;
        }
    }

    getPixel(col: number, row: number) {
        if (col < this.width && row < this.height && col >= 0 && row >= 0) {
            return this.buf[col + row * this.width]
        }
        return 0;
    }

    copy(col = 0, row = 0, width = this.width, height = this.height): Image {
        const sub = new Image(width, height);
        sub.x0 = col;
        sub.y0 = row;
        for (let c = 0; c < width; c++) {
            for (let r = 0; r < height; r++) {
                sub.setPixel(c, r, this.getPixel(col + c, row + r));
            }
        }
        return sub;
    }

    apply(change: Image, transparent = false) {
        let current: number;
        for (let c = 0; c < change.width; c++) {
            for (let r = 0; r < change.height; r++) {
                current = change.getPixel(c, r);

                if (!current && transparent) continue;
                this.setPixel(change.x0 + c, change.y0 + r, current);
            }
        }
    }
}


enum PixelBlock {
    Empty = 0,
    // Concrete Blocks
    WhiteConcrete = 1,
    OrangeConcrete = 2,
    MagentaConcrete = 3,
    LightBlueConcrete = 4,
    YellowConcrete = 5,
    LimeConcrete = 6,
    PinkConcrete = 7,
    GrayConcrete = 8,
    LightGrayConcrete = 9,
    CyanConcrete = 10,
    PurpleConcrete = 11,
    BlueConcrete = 12,
    BrownConcrete = 13,
    GreenConcrete = 14,
    RedConcrete = 15,
    BlackConcrete = 16,

    // Terracotta Blocks
    WhiteTerracotta = 17,
    OrangeTerracotta = 18,
    MagentaTerracotta = 19,
    LightBlueTerracotta = 20,
    YellowTerracotta = 21,
    LimeTerracotta = 22,
    PinkTerracotta = 23,
    GrayTerracotta = 24,
    LightGrayTerracotta = 25,
    CyanTerracotta = 26,
    PurpleTerracotta = 27,
    BlueTerracotta = 28,
    BrownTerracotta = 29,
    GreenTerracotta = 30,
    RedTerracotta = 31,
    BlackTerracotta = 32,
    Terracotta=33,

    // Wool Blocks
    WhiteWool = 34,
    OrangeWool = 35,
    MagentaWool = 36,
    LightBlueWool = 37,
    YellowWool = 38,
    LimeWool = 39,
    PinkWool = 40,
    GrayWool = 41,
    LightGrayWool = 42,
    CyanWool = 43,
    PurpleWool = 44,
    BlueWool = 45,
    BrownWool = 46,
    GreenWool = 47,
    RedWool = 48,
    BlackWool = 49
}


function getMinecraftBlock(block: PixelBlock): number {
    switch (block) {
        case PixelBlock.WhiteConcrete:
            return WHITE_CONCRETE;

        case PixelBlock.OrangeConcrete:
            return ORANGE_CONCRETE;

        case PixelBlock.MagentaConcrete:
            return MAGENTA_CONCRETE;

        case PixelBlock.LightBlueConcrete:
            return LIGHT_BLUE_CONCRETE;

        case PixelBlock.YellowConcrete:
            return YELLOW_CONCRETE;

        case PixelBlock.LimeConcrete:
            return LIME_CONCRETE;

        case PixelBlock.PinkConcrete:
            return PINK_CONCRETE;

        case PixelBlock.GrayConcrete:
            return GRAY_CONCRETE;

        case PixelBlock.LightGrayConcrete:
            return LIGHT_GRAY_CONCRETE;

        case PixelBlock.CyanConcrete:
            return CYAN_CONCRETE;

        case PixelBlock.PurpleConcrete:
            return PURPLE_CONCRETE;

        case PixelBlock.BlueConcrete:
            return BLUE_CONCRETE;

        case PixelBlock.BrownConcrete:
            return BROWN_CONCRETE;

        case PixelBlock.GreenConcrete:
            return GREEN_CONCRETE;

        case PixelBlock.RedConcrete:
            return RED_CONCRETE;

        case PixelBlock.BlackConcrete:
            return BLACK_CONCRETE;

        case PixelBlock.WhiteTerracotta:
            return WHITE_TERRACOTTA;

        case PixelBlock.OrangeTerracotta:
            return ORANGE_TERRACOTTA;

        case PixelBlock.MagentaTerracotta:
            return MAGENTA_TERRACOTTA;
        
        case PixelBlock.LightBlueTerracotta:
            return LIGHT_BLUE_TERRACOTTA;
        
        case PixelBlock.YellowTerracotta:
            return YELLOW_TERRACOTTA;
        
        case PixelBlock.LimeTerracotta:
            return LIME_TERRACOTTA;
        
        case PixelBlock.PinkTerracotta:
            return PINK_TERRACOTTA;
        
        case PixelBlock.GrayTerracotta:
            return GRAY_TERRACOTTA;
        
        case PixelBlock.LightGrayTerracotta:
            return LIGHT_GRAY_TERRACOTTA;
        
        case PixelBlock.CyanTerracotta:
            return CYAN_TERRACOTTA;
        
        case PixelBlock.PurpleTerracotta:
            return PURPLE_TERRACOTTA;
        
        case PixelBlock.BlueTerracotta:
            return BLUE_TERRACOTTA;
        
        case PixelBlock.BrownTerracotta:
            return BROWN_TERRACOTTA;
        
        case PixelBlock.GreenTerracotta:
            return GREEN_TERRACOTTA;
        
        case PixelBlock.RedTerracotta:
            return RED_TERRACOTTA;
        
        case PixelBlock.BlackTerracotta:
            return BLACK_TERRACOTTA;

        case PixelBlock.Terracotta:
            return HARDENED_CLAY;

        case PixelBlock.WhiteWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                WHITE
            );
        
        case PixelBlock.OrangeWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                ORANGE
            );
        
        case PixelBlock.MagentaWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                MAGENTA
            );
        
        case PixelBlock.LightBlueWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                LIGHT_BLUE
            );
        
        case PixelBlock.YellowWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                YELLOW
            );
        
        case PixelBlock.LimeWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                LIME
            );
        
        case PixelBlock.PinkWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                PINK
            );
        
        case PixelBlock.GrayWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                GRAY
            );
        
        case PixelBlock.LightGrayWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                LIGHT_GRAY
            );
        
        case PixelBlock.CyanWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                CYAN
            );
        
        case PixelBlock.PurpleWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                PURPLE
            );
        
        case PixelBlock.BlueWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                BLUE
            );
        
        case PixelBlock.BrownWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                BROWN
            );
        
        case PixelBlock.GreenWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                GREEN
            );
        
        case PixelBlock.RedWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                RED
            );
        
        case PixelBlock.BlackWool:
            return blocks.colorToBlock(
                ColoredBlock.Wool,
                BLACK
            );
    }

    return 0;
}

class BlockImage {
    protected buf: PixelBlock[];

    constructor(public width: number, public height: number) {
        if (!this.width) this.width = 16;
        if (!this.height) this.height = 16;

        this.buf = [];

        for (let i = 0; i < this.width * this.height; i++) {
            this.buf.push(0);
        }
    }

    setBlock(col: number, row: number, block: PixelBlock) {
        if (
            col < this.width &&
            row < this.height &&
            col >= 0 &&
            row >= 0
        ) {
            this.buf[col + row * this.width] = block;
        }
    }

    getBlock(col: number, row: number) {
        if (
            col < this.width &&
            row < this.height &&
            col >= 0 &&
            row >= 0
        ) {
            return this.buf[col + row * this.width];
        }

        return PixelBlock.Empty;
    }
}

class BlockStructure {
    protected buf: PixelBlock[];

    constructor(public width: number, public height: number, public depth: number) {
        this.buf = [];

        for (let i = 0; i < this.width * this.height * this.depth; i++) {
            this.buf.push(PixelBlock.Empty);
        }
    }

    setBlock(x: number, y: number, z: number, block: PixelBlock) {
        if (x >= 0 && x < this.width &&
            y >= 0 && y < this.height &&
            z >= 0 && z < this.depth) {
            this.buf[x + z * this.width + y * this.width * this.depth] = block;
        }
    }

    getBlock(x: number, y: number, z: number): PixelBlock {
        if (x >= 0 && x < this.width &&
            y >= 0 && y < this.height &&
            z >= 0 && z < this.depth) {
            return this.buf[x + z * this.width + y * this.width * this.depth];
        }

        return PixelBlock.Empty;
    }
}

function parseBlockImage(data: string): BlockImage {
    let parts = data.split("|");

    let size = parts[0].split(",");

    let width = parseInt(size[0]);
    let height = parseInt(size[1]);

    let blockData = parts[1].split(",");

    let image = new BlockImage(width, height);

    for (let i = 0; i < blockData.length; i++) {
        let blockId = parseInt(blockData[i]);

        let x = i % width;
        let y = Math.floor(i / width);

        image.setBlock(
            x,
            y,
            blockId as PixelBlock
        );
    }

    return image;
}


function drawBlockImage(
    image: BlockImage,
    position: Position,
    direction: CompassDirection
) {
    player.say(
        "Draw start: " +
        image.width +
        "x" +
        image.height
    );

    for (let y = 0; y < image.height; y++) {

        if (y % 4 == 0) {
            player.say(
                "Drawing row " +
                y +
                " / " +
                image.height
            );
        }

        for (let x = 0; x < image.width; x++) {

            let pixelBlock = image.getBlock(x, y);

            if (pixelBlock == PixelBlock.Empty) {
                continue;
            }

            let minecraftBlock =
                getMinecraftBlock(pixelBlock);

            let drawPos: Position;

            if (direction == WEST) {
                drawPos = positions.add(
                    position,
                    pos(x, -y, 0)
                );
            }
            else if (direction == EAST) {
                drawPos = positions.add(
                    position,
                    pos(-x, -y, 0)
                );
            }
            else if (direction == NORTH) {
                drawPos = positions.add(
                    position,
                    pos(0, -y, x)
                );
            }
            else {
                drawPos = positions.add(
                    position,
                    pos(0, -y, -x)
                );
            }
            
            blocks.place(
                minecraftBlock,
                drawPos
            );
        }
    }

    player.say("Draw complete");
}


namespace pixelArt {
    //% block="BlockImage Test"
    //% blockHidden=true
    export function testBlockImage() {
        let image = new BlockImage(2, 2);
    
        image.setBlock(
            0,
            0,
            PixelBlock.RedConcrete
        );
    
        image.setBlock(
            1,
            0,
            PixelBlock.WhiteTerracotta
        );
    
        image.setBlock(
            0,
            1,
            PixelBlock.BlueConcrete
        );
    
        drawBlockImage(
            image,
            pos(0, 1, 0),
            WEST
        );
    }

    //% block="Draw BlockImage $data at $position facing $direction"
    export function drawBlockImageFromData(
        data: string,
        position: Position,
        direction: CompassDirection
    ) {
        let image = parseBlockImage(data);
    
        drawBlockImage(
            image,
            position,
            direction
        );
    }
}
