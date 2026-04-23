// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MovieTicket is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId = 1;
    IERC20 public paymentToken;

    struct TicketInfo {
        string showtimeId;
        string seat;
        uint256 pricePaid;
        uint256 issuedAt;
        bool used;
    }

    mapping(uint256 => TicketInfo) public tickets;
    mapping(string => mapping(string => bool)) public seatTaken;

    event TicketMinted(
        uint256 indexed tokenId,
        address indexed buyer,
        string showtimeId,
        string seat,
        uint256 pricePaid
    );
    event TicketUsed(uint256 indexed tokenId);

    constructor(address initialOwner, address _paymentToken) ERC721("MovieTicket", "MTIX") Ownable(initialOwner) {
        paymentToken = IERC20(_paymentToken);
    }

    function mintTicket(
        address to,
        string calldata showtimeId,
        string calldata seat,
        uint256 price,
        string calldata tokenUri
    ) external returns (uint256) {
        require(bytes(showtimeId).length > 0, "showtimeId required");
        require(bytes(seat).length > 0, "seat required");
        require(!seatTaken[showtimeId][seat], "seat already minted");
        require(price > 0, "price must be greater than 0");

        // Transfer CIT from buyer to contract
        require(paymentToken.transferFrom(msg.sender, address(this), price), "CIT transfer failed");

        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenUri);

        tickets[tokenId] = TicketInfo({
            showtimeId: showtimeId,
            seat: seat,
            pricePaid: price,
            issuedAt: block.timestamp,
            used: false
        });
        seatTaken[showtimeId][seat] = true;

        emit TicketMinted(tokenId, to, showtimeId, seat, price);
        return tokenId;
    }

    function mintBatch(
        address to,
        string calldata showtimeId,
        string[] calldata seats,
        uint256 pricePerSeat,
        string calldata tokenUri
    ) external returns (uint256[] memory) {
        uint256 n = seats.length;
        require(n > 0, "no seats");
        uint256[] memory ids = new uint256[](n);
        uint256 totalPrice = pricePerSeat * n;

        // Transfer CIT from buyer to contract
        require(paymentToken.transferFrom(msg.sender, address(this), totalPrice), "CIT transfer failed");

        for (uint256 i = 0; i < n; i++) {
            require(!seatTaken[showtimeId][seats[i]], "seat already minted");
            uint256 tokenId = _nextTokenId++;
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, tokenUri);

            tickets[tokenId] = TicketInfo({
                showtimeId: showtimeId,
                seat: seats[i],
                pricePaid: pricePerSeat,
                issuedAt: block.timestamp,
                used: false
            });
            seatTaken[showtimeId][seats[i]] = true;
            ids[i] = tokenId;

            emit TicketMinted(tokenId, to, showtimeId, seats[i], pricePerSeat);
        }
        return ids;
    }

    function markUsed(uint256 tokenId) external onlyOwner {
        require(_ownerOf(tokenId) != address(0), "no such ticket");
        require(!tickets[tokenId].used, "already used");
        tickets[tokenId].used = true;
        emit TicketUsed(tokenId);
    }

    function withdraw(address payable to) external onlyOwner {
        to.transfer(address(this).balance);
    }
}
