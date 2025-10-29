const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

canvas.width = 1280
canvas.height = 640

c.fillStyle = 'white'
c.fillRect(0, 0, canvas.width, canvas.height)

const image = new Image()
image.src = 'assets/images/desertmap.png'

const playerImage = new Image()
playerImage.src = 'assets/images/player_Front_Sheet.png'

image.onload = () => {
    c.drawImage(image,0,-150)
    c.drawImage(
        playerImage,
        canvas.width / 2 - playerImage.width/2,
        canvas.height / 2 - playerImage.height/2
    )
    
    
}