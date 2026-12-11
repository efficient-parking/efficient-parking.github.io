# Efficient Parking Website

The web service has been developed to make the Efficient Parking service accessible from anywhere.

The website is based on three main principles:

- **Simple design:** the website has been designed with a simple and intuitive interface that allows users to complete payment transactions quickly.

- **Private access:** the site signs users in through the API on the Raspberry Pi. The API returns only the parking details belonging to the signed-in account.

- **Organization:** the website is designed to simplify the customer's experience and make the service easier to use.

## Connect the Raspberry Pi

Follow the [Raspberry Pi setup](https://github.com/efficient-parking/ep-main) to configure registration email, start the API and make it reachable over HTTPS. Set `EP_API_BASE_URL` in `assets/js/api.js` to that HTTPS address, for example `https://api.example.com`, and publish the site from the repository root. The API's `--origin` must match the site's origin exactly. It defaults to `https://efficient-parking.github.io`.

Users request a one-time code by email and create their own account on the registration page. The API uses the verified plate and email pairs configured on the Pi. The operator handles password resets. The website shows the current or most recent stay and refreshes it every five seconds. Vehicle records and passwords belong on the Pi and must stay out of the website repository.

The website was developed using **HTML (HyperText Markup Language)**, a markup language used to define the structure and presentation of content on a web page. HTML is not a programming language; rather, it describes the structure and layout of web content.

Another language used is **CSS (Cascading Style Sheets)**, which is used to define the presentation and formatting of HTML documents. CSS allows the appearance of HTML elements to be customized.

Finally, for the programming part Javascript, an object-oriented programming language, was used and events that allow the developer to run scripts.

## Project structure

- `index.html` is the public homepage.
- `pages/` contains the login, signup, recovery and account pages.
- `assets/css/`, `assets/js/`, `assets/images/` and `assets/vendor/` contain styles, scripts, images and the remaining runtime dependency.
- `downloads/` contains the Android application package.

The site is static and can be published from the repository root.
