import Foundation

struct Listing: Decodable, Identifiable {
    let id: String
    let title: String
    let city: String
    let countryCode: String
    let nightlyPrice: String
    let currency: String
    let maxGuests: Int

    enum CodingKeys: String, CodingKey {
        case id, title, city, countryCode, nightlyPrice, currency, maxGuests
    }

    init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        id = try values.decode(String.self, forKey: .id)
        title = try values.decode(String.self, forKey: .title)
        city = try values.decode(String.self, forKey: .city)
        countryCode = try values.decode(String.self, forKey: .countryCode)
        if let stringPrice = try? values.decode(String.self, forKey: .nightlyPrice) {
            nightlyPrice = stringPrice
        } else {
            nightlyPrice = String(try values.decode(Double.self, forKey: .nightlyPrice))
        }
        currency = try values.decode(String.self, forKey: .currency)
        maxGuests = try values.decode(Int.self, forKey: .maxGuests)
    }
}
