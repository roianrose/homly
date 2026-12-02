import Foundation

struct Listing: Decodable, Identifiable {
    let id: String
    let title: String
    let city: String
    let countryCode: String
    let nightlyPrice: String
    let currency: String
    let maxGuests: Int
}
